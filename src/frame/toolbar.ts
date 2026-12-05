import { mountBadge, mountButton, mountSelect, mountTextField } from '@openchamber/sdk/ui';
import {
  addSavedTcpTarget,
  canStopOrDisconnectDevice,
  findDeviceMatch,
  missingSavedTcpTargets,
  normalizeTcpAddress,
  parseSavedTcpTargets,
  removeSavedTcpTarget,
} from '../shared/devices.ts';
import type { AndroidDevice, QualityPreset, SimulatorState } from '../shared/types.ts';
import type { FrameController } from './host.ts';

const SVG_NS = 'http://www.w3.org/2000/svg';
const CHEVRON_PATH = 'M12 13.172l4.95-4.95 1.414 1.414L12 16 5.636 9.636 7.05 8.222z';
const CHECK_PATH = 'M10 15.172l9.192-9.193 1.415 1.414L10 18l-6.364-6.364 1.414-1.414z';

function makeSdkIcon(pathData: string, size: number, className?: string): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.style.width = `calc(${size}rem / 14)`;
  svg.style.height = `calc(${size}rem / 14)`;
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'currentColor');
  if (className) svg.setAttribute('class', className);
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', pathData);
  svg.append(path);
  return svg;
}

function deviceDisplayLabel(d: AndroidDevice): string {
  return d.avdName || d.model || d.label;
}

function deviceOptionHint(d: AndroidDevice): string {
  if (d.transport === 'tcp') {
    return d.apiLevel ? `${d.state} · API ${d.apiLevel} · TCP` : `${d.state} · TCP`;
  }
  return d.apiLevel ? `${d.state} · API ${d.apiLevel}` : d.state;
}

export interface ToolbarOptions {
  readonly showFrameToggle?: boolean;
  readonly inlineDevicePicker?: boolean;
  readonly onPickDevice?: (id: string) => void;
  readonly onExtrasToggle?: (open: boolean) => void;
  readonly onDrawerToggle?: (open: boolean) => void;
}

export interface ToolbarHandle {
  readonly update: (state: SimulatorState) => void;
  readonly isExtrasOpen: () => boolean;
}

export function createToolbar(
  container: HTMLElement,
  ctrl: FrameController,
  options: ToolbarOptions = {},
): ToolbarHandle {
  const wrap = document.createElement('div');
  wrap.className = 'oc-bar-wrap';

  const row = document.createElement('div');
  row.className = 'oc-bar-row';

  const deviceBox = document.createElement('div');
  deviceBox.className = 'oc-slot-device';
  const powerBox = document.createElement('div');
  powerBox.className = 'oc-slot-btn';
  const navGroup = document.createElement('div');
  navGroup.className = 'oc-slot-group';
  const backBox = document.createElement('div');
  const homeBox = document.createElement('div');
  const recentsBox = document.createElement('div');
  navGroup.append(backBox, homeBox, recentsBox);

  const actGroup = document.createElement('div');
  actGroup.className = 'oc-slot-group';
  const rotateBox = document.createElement('div');
  const darkBox = document.createElement('div');
  const lockBox = document.createElement('div');
  const frameBox = document.createElement('div');
  const qualityBox = document.createElement('div');
  const extrasToggleBox = document.createElement('div');
  actGroup.append(rotateBox, darkBox, lockBox);
  if (options.showFrameToggle) actGroup.append(frameBox);
  actGroup.append(qualityBox, extrasToggleBox);

  const badgeBox = document.createElement('div');
  badgeBox.className = 'oc-slot-badge';

  row.append(deviceBox, powerBox, navGroup, actGroup, badgeBox);

  // Inline expandable device picker drawer (used in 44px docked panel to avoid fixed-popup clipping)
  const deviceDrawer = document.createElement('div');
  deviceDrawer.className = 'oc-sdk oc-device-drawer';
  deviceDrawer.style.display = 'none';

  const deviceListEl = document.createElement('div');
  deviceListEl.className = 'oc-device-list';
  deviceListEl.setAttribute('role', 'listbox');
  deviceListEl.setAttribute('aria-label', 'Android devices');

  // TCP host:port connect widgets (mounted in deviceDrawer for panel, or extrasRow for page)
  const tcpInputBox = document.createElement('div');
  const tcpBtnBox = document.createElement('div');

  // Expandable inline row for APK Install & Open URL / Deep Link (plus TCP Connect when no inline drawer)
  const extrasRow = document.createElement('div');
  extrasRow.className = 'oc-extras-row';
  extrasRow.style.display = 'none';

  const apkPair = document.createElement('div');
  apkPair.className = 'oc-extra-pair';
  const apkInputBox = document.createElement('div');
  apkInputBox.className = 'oc-extra-field';
  const apkBtnBox = document.createElement('div');
  apkBtnBox.className = 'oc-extra-btn';
  apkPair.append(apkInputBox, apkBtnBox);

  const urlPair = document.createElement('div');
  urlPair.className = 'oc-extra-pair';
  const urlInputBox = document.createElement('div');
  urlInputBox.className = 'oc-extra-field';
  const urlBtnBox = document.createElement('div');
  urlBtnBox.className = 'oc-extra-btn';
  urlPair.append(urlInputBox, urlBtnBox);

  extrasRow.append(apkPair, urlPair);

  if (options.inlineDevicePicker) {
    const tcpRow = document.createElement('div');
    tcpRow.className = 'oc-tcp-row';
    tcpInputBox.className = 'oc-tcp-field';
    tcpBtnBox.className = 'oc-tcp-btn';
    tcpRow.append(tcpInputBox, tcpBtnBox);
    deviceDrawer.append(deviceListEl, tcpRow);
    wrap.append(row, deviceDrawer, extrasRow);
  } else {
    const tcpPair = document.createElement('div');
    tcpPair.className = 'oc-extra-pair';
    tcpInputBox.className = 'oc-extra-field';
    tcpBtnBox.className = 'oc-extra-btn';
    tcpPair.append(tcpInputBox, tcpBtnBox);
    extrasRow.append(tcpPair);
    wrap.append(row, extrasRow);
  }

  container.append(wrap);

  let latest: SimulatorState | null = null;
  let extrasOpen = false;
  let deviceDrawerOpen = false;
  let apkValue = '';
  let urlValue = '';
  let tcpValue = '';
  let connectingTcp = false;
  let stoppingDevice = false;
  let restoredStorage = false;
  let userPickedDevice = false;
  let pendingRestoreDevice: string | null = null;
  let lastRenderedDeviceSig = '';
  let storageQueue: Promise<void> = Promise.resolve();

  async function clearSelectedDeviceIfMatches(target: string): Promise<void> {
    if (options.onPickDevice) return;
    const saved = await ctrl.host.storage.get('selectedDevice').catch(() => undefined);
    if (typeof saved !== 'string') return;
    const normTarget = normalizeTcpAddress(target);
    if (saved === target || (normTarget && normalizeTcpAddress(saved) === normTarget)) {
      await ctrl.host.storage.delete('selectedDevice').catch(() => undefined);
    }
  }

  function updateSavedTcpTargets(
    updater: (current: readonly string[]) => string[],
  ): Promise<string[]> {
    const run = storageQueue.then(async () => {
      const raw = await ctrl.host.storage.get('savedTcpTargets').catch(() => undefined);
      const current = parseSavedTcpTargets(raw);
      const next = updater(current);
      if (JSON.stringify(next) !== JSON.stringify(current)) {
        await ctrl.host.storage.set('savedTcpTargets', next).catch(() => undefined);
      }
      return next;
    });
    storageQueue = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  ctrl.host.onServiceEvent((ev) => {
    if (ev.topic === 'tcp-disconnected' && ev.data && typeof ev.data === 'object') {
      const payload = ev.data as { serial?: unknown; normalized?: unknown };
      const target =
        typeof payload.normalized === 'string'
          ? payload.normalized
          : typeof payload.serial === 'string'
            ? payload.serial
            : '';
      if (target) {
        void updateSavedTcpTargets((cur) => removeSavedTcpTarget(cur, target));
        void clearSelectedDeviceIfMatches(target);
      }
      void ctrl.refresh();
    }
  });

  const targetBody = (extra: Record<string, unknown> = {}) => {
    const id = latest?.active?.id;
    return id ? { id, ...extra } : extra;
  };

  const selectDevice = (id: string) => {
    userPickedDevice = true;
    pendingRestoreDevice = null;
    if (options.onPickDevice) {
      options.onPickDevice(id);
    } else {
      void ctrl.host.storage.set('selectedDevice', id).catch(() => undefined);
      void ctrl.post('/select', { id });
    }
  };

  // Device selector: either inline drawer trigger (panel) or SDK select popup (page)
  let deviceSelect: ReturnType<typeof mountSelect> | null = null;
  let triggerBtn: HTMLButtonElement | null = null;
  let triggerValueEl: HTMLSpanElement | null = null;

  function setExtrasOpen(open: boolean): void {
    if (extrasOpen === open) return;
    extrasOpen = open;
    extrasRow.style.display = extrasOpen ? 'flex' : 'none';
    extrasToggleBtn.update({ variant: extrasOpen ? 'secondary' : 'ghost' });
    if (extrasOpen && deviceDrawerOpen) {
      setDeviceDrawerOpen(false);
    }
    options.onExtrasToggle?.(extrasOpen);
  }

  const onOutsideDrawerPointerDown = (ev: PointerEvent) => {
    if (!deviceDrawerOpen) return;
    const t = ev.target;
    if (t instanceof Node && (deviceBox.contains(t) || deviceDrawer.contains(t))) return;
    setDeviceDrawerOpen(false);
  };

  function setDeviceDrawerOpen(open: boolean): void {
    if (!options.inlineDevicePicker || deviceDrawerOpen === open) return;
    deviceDrawerOpen = open;
    deviceDrawer.style.display = deviceDrawerOpen ? 'flex' : 'none';
    triggerBtn?.setAttribute('aria-expanded', deviceDrawerOpen ? 'true' : 'false');
    if (deviceDrawerOpen) {
      if (extrasOpen) setExtrasOpen(false);
      document.addEventListener('pointerdown', onOutsideDrawerPointerDown, true);
    } else {
      document.removeEventListener('pointerdown', onOutsideDrawerPointerDown, true);
    }
    options.onDrawerToggle?.(deviceDrawerOpen);
  }

  if (options.inlineDevicePicker) {
    const selectWrap = document.createElement('div');
    selectWrap.className = 'oc-sdk oc-sdk-select';
    triggerBtn = document.createElement('button');
    triggerBtn.type = 'button';
    triggerBtn.className = 'oc-sdk-trigger';
    triggerBtn.setAttribute('aria-haspopup', 'listbox');
    triggerBtn.setAttribute('aria-expanded', 'false');
    triggerBtn.setAttribute('aria-label', 'Select Android device');
    triggerValueEl = document.createElement('span');
    triggerValueEl.className = 'oc-sdk-trigger-value';
    triggerValueEl.dataset.empty = 'true';
    triggerValueEl.textContent = 'No devices';
    triggerBtn.append(triggerValueEl, makeSdkIcon(CHEVRON_PATH, 14, 'oc-sdk-trigger-chevron'));
    selectWrap.append(triggerBtn);
    deviceBox.append(selectWrap);

    triggerBtn.addEventListener('click', () => {
      setDeviceDrawerOpen(!deviceDrawerOpen);
    });
    triggerBtn.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && deviceDrawerOpen) {
        ev.preventDefault();
        setDeviceDrawerOpen(false);
      } else if (ev.key === 'ArrowDown' && !deviceDrawerOpen) {
        ev.preventDefault();
        setDeviceDrawerOpen(true);
        const focusTarget =
          deviceListEl.querySelector<HTMLElement>('.oc-sdk-option[aria-selected="true"]') ??
          deviceListEl.querySelector<HTMLElement>('.oc-sdk-option');
        focusTarget?.focus();
      }
    });
    deviceListEl.addEventListener('keydown', (ev) => {
      const items = [...deviceListEl.querySelectorAll<HTMLElement>('.oc-sdk-option')];
      if (items.length === 0) return;
      const curIdx = items.indexOf(document.activeElement as HTMLElement);
      if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        items[(curIdx + 1) % items.length]?.focus();
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        items[(curIdx <= 0 ? items.length - 1 : curIdx - 1)]?.focus();
      } else if (ev.key === 'Home') {
        ev.preventDefault();
        items[0]?.focus();
      } else if (ev.key === 'End') {
        ev.preventDefault();
        items[items.length - 1]?.focus();
      }
    });
    deviceDrawer.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && deviceDrawerOpen) {
        ev.preventDefault();
        setDeviceDrawerOpen(false);
        triggerBtn?.focus();
      }
    });
  } else {
    deviceSelect = mountSelect(deviceBox, {
      value: null,
      options: [],
      placeholder: 'No devices',
      onChange: selectDevice,
    });
  }

  const powerBtn = mountButton(powerBox, {
    label: 'Boot',
    variant: 'outline',
    size: 'xs',
    onClick: () => {
      const dev = latest?.active;
      if (!dev) return;
      if (dev.state === 'off' && dev.avdName) {
        if (!options.onPickDevice) {
          void ctrl.host.storage.set('selectedDevice', dev.id).catch(() => undefined);
        }
        void ctrl.act('/boot', { id: dev.id, avdName: dev.avdName });
      } else if (canStopOrDisconnectDevice(dev) && dev.serial) {
        if (stoppingDevice) return;
        const serial = dev.serial;
        stoppingDevice = true;
        if (latest) syncPowerButton(latest);
        void (async () => {
          try {
            const res = await ctrl.post('/shutdown', { id: dev.id });
            if (res.ok && dev.transport === 'tcp') {
              await updateSavedTcpTargets((cur) => removeSavedTcpTarget(cur, serial));
              await clearSelectedDeviceIfMatches(serial);
            }
          } finally {
            stoppingDevice = false;
            if (latest) syncPowerButton(latest);
          }
        })();
      }
    },
  });

  const backBtn = mountButton(backBox, {
    label: 'Back',
    variant: 'ghost',
    size: 'xs',
    onClick: () => void ctrl.act('/button', targetBody({ name: 'back' })),
  });
  const homeBtn = mountButton(homeBox, {
    label: 'Home',
    variant: 'ghost',
    size: 'xs',
    onClick: () => void ctrl.act('/button', targetBody({ name: 'home' })),
  });
  const recentsBtn = mountButton(recentsBox, {
    label: 'Recents',
    variant: 'ghost',
    size: 'xs',
    onClick: () => void ctrl.act('/button', targetBody({ name: 'recents' })),
  });
  const rotateBtn = mountButton(rotateBox, {
    label: 'Rotate',
    variant: 'ghost',
    size: 'xs',
    onClick: () => void ctrl.act('/rotate', targetBody()),
  });
  const darkBtn = mountButton(darkBox, {
    label: 'Theme',
    variant: 'ghost',
    size: 'xs',
    onClick: () => void ctrl.act('/appearance', targetBody()),
  });
  const lockBtn = mountButton(lockBox, {
    label: 'Power',
    variant: 'ghost',
    size: 'xs',
    onClick: () => void ctrl.act('/button', targetBody({ name: 'power' })),
  });
  const frameBtn = options.showFrameToggle
    ? mountButton(frameBox, {
        label: 'Frame',
        variant: 'outline',
        size: 'xs',
        onClick: () => {
          const next = !(latest?.framed ?? true);
          void ctrl.host.storage.set('framed', next).catch(() => undefined);
          void ctrl.act('/frame', { on: next });
        },
      })
    : null;

  const qualityNext: Record<QualityPreset, QualityPreset> = {
    full: 'balanced',
    balanced: 'fast',
    fast: 'full',
  };
  const qualityLabel: Record<QualityPreset, string> = {
    full: '1:1',
    balanced: '1:2',
    fast: '1:3',
  };
  const qualityBtn = mountButton(qualityBox, {
    label: '1:2',
    variant: 'outline',
    size: 'xs',
    onClick: () => {
      const q = qualityNext[latest?.quality ?? 'balanced'];
      void ctrl.host.storage.set('quality', q).catch(() => undefined);
      void ctrl.act('/quality', { value: q });
    },
  });

  const extrasToggleBtn = mountButton(extrasToggleBox, {
    label: options.inlineDevicePicker ? 'APK / URL' : 'APK / URL / TCP',
    variant: 'ghost',
    size: 'xs',
    onClick: () => setExtrasOpen(!extrasOpen),
  });

  const badge = mountBadge(badgeBox, { label: 'idle', tone: 'neutral' });

  const apkField = mountTextField(apkInputBox, {
    value: '',
    placeholder: '~/path/to/app-debug.apk',
    onChange: (val) => {
      apkValue = val;
    },
  });
  const apkInstallBtn = mountButton(apkBtnBox, {
    label: 'Install APK',
    variant: 'outline',
    size: 'sm',
    onClick: () => {
      if (!apkValue.trim()) return;
      void ctrl.act('/install-apk', targetBody({ apkPath: apkValue.trim() }));
    },
  });

  const urlField = mountTextField(urlInputBox, {
    value: '',
    placeholder: 'https://... or myapp://deeplink',
    onChange: (val) => {
      urlValue = val;
    },
  });
  const urlOpenBtn = mountButton(urlBtnBox, {
    label: 'Open URL',
    variant: 'outline',
    size: 'sm',
    onClick: () => {
      if (!urlValue.trim()) return;
      void ctrl.act('/open-url', targetBody({ url: urlValue.trim() }));
    },
  });

  const tcpField = mountTextField(tcpInputBox, {
    value: '',
    mono: true,
    placeholder: 'TCP host:port (10.0.0.5:5555)',
    onChange: (val) => {
      tcpValue = val;
      tcpField.update({ value: tcpValue, error: undefined });
    },
  });

  const submitTcpConnect = async () => {
    if (connectingTcp) return;
    const raw = tcpValue.trim();
    if (!raw) {
      tcpField.update({ value: tcpValue, error: 'Enter host:port (e.g. 192.168.1.50:5555)' });
      return;
    }
    connectingTcp = true;
    tcpField.update({ value: tcpValue, error: undefined, disabled: true });
    tcpConnectBtn.update({ loading: true });
    try {
      const res = await ctrl.post('/connect', {
        address: raw,
        select: !options.onPickDevice,
      });
      if (!res.ok) {
        tcpField.update({ value: tcpValue, error: res.error, disabled: false });
        return;
      }
      const savedAddr = res.state.connectedAddress ?? normalizeTcpAddress(raw);
      await updateSavedTcpTargets((cur) => addSavedTcpTarget(cur, savedAddr));
      tcpValue = '';
      tcpField.update({ value: '', error: undefined, disabled: false });
      const pickedId = res.state.connectedId ?? res.state.connectedAddress;
      if (options.onPickDevice && pickedId) {
        options.onPickDevice(pickedId);
      } else if (!options.onPickDevice && pickedId) {
        userPickedDevice = true;
        pendingRestoreDevice = null;
        void ctrl.host.storage.set('selectedDevice', pickedId).catch(() => undefined);
      }
      if (options.inlineDevicePicker) {
        setDeviceDrawerOpen(false);
      }
    } finally {
      connectingTcp = false;
      tcpField.update({ value: tcpValue, disabled: false });
      tcpConnectBtn.update({ loading: false });
    }
  };

  const tcpConnectBtn = mountButton(tcpBtnBox, {
    label: 'Connect',
    variant: 'outline',
    size: 'sm',
    onClick: () => void submitTcpConnect(),
  });

  tcpInputBox.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' && !ev.isComposing) {
      ev.preventDefault();
      void submitTcpConnect();
    }
  });

  const renderInlineDeviceList = (state: SimulatorState, selectedVal: string | null) => {
    if (!triggerValueEl || !triggerBtn) return;
    const current =
      state.devices.find((d) => d.id === selectedVal || d.serial === selectedVal) ?? null;
    const nextTriggerText = current ? deviceDisplayLabel(current) : 'No devices';
    if (triggerValueEl.textContent !== nextTriggerText) {
      triggerValueEl.textContent = nextTriggerText;
    }
    triggerValueEl.dataset.empty = current ? 'false' : 'true';
    triggerBtn.title = current ? `${current.label} (${current.state})` : 'No devices';

    const sig = `${selectedVal ?? ''}|${state.devices
      .map((d) => `${d.id}:${d.state}:${d.apiLevel ?? ''}:${d.transport}:${deviceDisplayLabel(d)}`)
      .join(',')}`;
    if (sig === lastRenderedDeviceSig) return;
    lastRenderedDeviceSig = sig;

    while (deviceListEl.firstChild) deviceListEl.removeChild(deviceListEl.firstChild);

    if (state.devices.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'oc-sdk-popup-empty';
      empty.textContent = 'No devices detected. Connect a TCP target below.';
      deviceListEl.append(empty);
      return;
    }

    for (const d of state.devices) {
      const isSelected = d.id === selectedVal || (d.serial !== null && d.serial === selectedVal);
      const opt = document.createElement('button');
      opt.type = 'button';
      opt.className = 'oc-sdk-option';
      opt.setAttribute('role', 'option');
      opt.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      opt.dataset.mark = 'check';
      opt.title = d.label;

      const dot = document.createElement('span');
      dot.className = 'oc-dev-dot';
      dot.dataset.state = d.state;

      const lbl = document.createElement('span');
      lbl.className = 'oc-sdk-option-label';
      lbl.textContent = deviceDisplayLabel(d);

      const hint = document.createElement('span');
      hint.className = 'oc-sdk-option-hint';
      hint.textContent = deviceOptionHint(d);

      const check = document.createElement('span');
      check.className = 'oc-sdk-option-check';
      check.append(makeSdkIcon(CHECK_PATH, 14));

      opt.append(dot, lbl, hint, check);
      opt.addEventListener('click', () => {
        setDeviceDrawerOpen(false);
        if (!isSelected) {
          selectDevice(d.id);
        }
      });
      deviceListEl.append(opt);
    }
  };

  const restorePreferences = async (state: SimulatorState) => {
    if (restoredStorage) return;
    restoredStorage = true;
    try {
      const [savedQuality, savedFramed, savedDevice, savedTcpRaw] = await Promise.all([
        ctrl.host.storage.get('quality'),
        options.showFrameToggle ? ctrl.host.storage.get('framed') : Promise.resolve(undefined),
        !options.onPickDevice ? ctrl.host.storage.get('selectedDevice') : Promise.resolve(undefined),
        ctrl.host.storage.get('savedTcpTargets'),
      ]);

      if (
        (savedQuality === 'full' || savedQuality === 'balanced' || savedQuality === 'fast') &&
        savedQuality !== state.quality
      ) {
        await ctrl.post('/quality', { value: savedQuality }, { silent: true });
      }
      if (
        options.showFrameToggle &&
        typeof savedFramed === 'boolean' &&
        savedFramed !== state.framed
      ) {
        await ctrl.post('/frame', { on: savedFramed }, { silent: true });
      }

      let restoredImmediate = false;
      if (
        !options.onPickDevice &&
        typeof savedDevice === 'string' &&
        savedDevice.length > 0 &&
        !userPickedDevice
      ) {
        const match = findDeviceMatch(state.devices, savedDevice);
        if (match) {
          restoredImmediate = true;
          if (match.id !== (state.active?.id ?? state.selectedId)) {
            await ctrl.post('/select', { id: match.id }, { silent: true });
          }
        } else {
          pendingRestoreDevice = savedDevice;
        }
      }

      const disconnected = new Set(
        (state.disconnectedTcpTargets ?? []).map((t) => normalizeTcpAddress(t)).filter(Boolean),
      );
      let savedTargets = parseSavedTcpTargets(savedTcpRaw);
      if (disconnected.size > 0 && savedTargets.some((t) => disconnected.has(t))) {
        savedTargets = await updateSavedTcpTargets((cur) =>
          cur.filter((t) => !disconnected.has(normalizeTcpAddress(t))),
        );
      }

      const missing = missingSavedTcpTargets(savedTargets, state.devices, disconnected);
      if (missing.length > 0) {
        await Promise.allSettled(
          missing.map(async (address) => {
            const res = await ctrl.post('/connect', { address, select: false }, { silent: true });
            if (res.ok && pendingRestoreDevice && !userPickedDevice && !restoredImmediate) {
              const latestDevices = ctrl.getState()?.devices ?? res.state.devices;
              const match = findDeviceMatch(latestDevices, pendingRestoreDevice);
              if (match) {
                pendingRestoreDevice = null;
                const curActiveId = ctrl.getState()?.active?.id ?? res.state.active?.id;
                if (match.id !== curActiveId) {
                  await ctrl.post('/select', { id: match.id }, { silent: true });
                }
              }
            }
          }),
        );
      }

      if (pendingRestoreDevice && !userPickedDevice) {
        const latestState = ctrl.getState() ?? state;
        const match = findDeviceMatch(latestState.devices, pendingRestoreDevice);
        if (match && match.id !== (latestState.active?.id ?? latestState.selectedId)) {
          await ctrl.post('/select', { id: match.id }, { silent: true });
        }
      }
      pendingRestoreDevice = null;
    } catch {
      // ignore storage or reconnect failure
    }
  };

  function syncPowerButton(state: SimulatorState): void {
    const active = state.active;
    const booting = active?.state === 'booting';
    const canBoot = active?.state === 'off' && Boolean(active.avdName);
    const canStop = canStopOrDisconnectDevice(active);

    powerBtn.update({
      label: canStop
        ? active?.kind === 'emulator'
          ? 'Off'
          : 'Unplug'
        : booting
          ? 'Booting…'
          : 'Boot',
      variant: canBoot ? 'default' : 'outline',
      disabled: stoppingDevice || (!canBoot && !canStop),
      loading: stoppingDevice || (booting && !canStop),
    });
  }

  return {
    isExtrasOpen: () => extrasOpen,
    update: (state: SimulatorState) => {
      latest = state;
      void restorePreferences(state);

      const selectedVal = state.active?.id ?? state.selectedId;
      if (options.inlineDevicePicker) {
        renderInlineDeviceList(state, selectedVal);
      } else {
        deviceSelect?.update({
          value: selectedVal,
          placeholder: state.devices.length > 0 ? 'Select device' : 'No devices',
          options: state.devices.map((d) => ({
            id: d.id,
            label: deviceDisplayLabel(d),
            hint: deviceOptionHint(d),
          })),
        });
      }

      const active = state.active;
      const booted = active?.state === 'booted';
      const booting = active?.state === 'booting';
      syncPowerButton(state);

      backBtn.update({ disabled: !booted });
      homeBtn.update({ disabled: !booted });
      recentsBtn.update({ disabled: !booted });
      rotateBtn.update({ disabled: !booted });
      darkBtn.update({
        disabled: !booted,
        label: state.appearance === 'dark' ? 'Light' : 'Dark',
      });
      lockBtn.update({ disabled: !booted });
      frameBtn?.update({
        variant: state.framed ? 'secondary' : 'outline',
      });
      qualityBtn.update({ label: qualityLabel[state.quality] });
      apkInstallBtn.update({ disabled: !booted });
      urlOpenBtn.update({ disabled: !booted });
      void apkField;
      void urlField;

      if (state.agentActive) {
        badge.update({ label: 'Agent', tone: 'info' });
      } else if (!state.toolsAvailable.adb) {
        badge.update({ label: 'No adb', tone: 'error' });
      } else if (booted && state.stream.running) {
        badge.update({ label: `${state.stream.fps} fps`, tone: 'success' });
      } else if (booting) {
        badge.update({ label: 'Booting', tone: 'info' });
      } else if (active) {
        badge.update({ label: active.state, tone: 'neutral' });
      } else {
        badge.update({ label: 'None', tone: 'neutral' });
      }
    },
  };
}
