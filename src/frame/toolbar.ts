import {
  mountBadge,
  mountButton,
  mountSelect,
  mountTextField,
  type ButtonSize,
  type ButtonVariant,
  type Handle,
} from '@openchamber/sdk/ui';
import {
  addSavedTcpTarget,
  canStopOrDisconnectDevice,
  findDeviceMatch,
  missingSavedTcpTargets,
  normalizeTcpAddress,
  parseSavedTcpTargets,
  removeSavedTcpTarget,
} from '../shared/devices.ts';
import {
  DEFAULT_STREAM_CONFIG,
  STREAM_BITRATE_OPTIONS,
  STREAM_CODEC_OPTIONS,
  STREAM_FPS_OPTIONS,
  STREAM_JPEG_Q_OPTIONS,
  STREAM_MAX_SIZE_OPTIONS,
  matchingQualityPreset,
  streamConfigEqual,
  type AndroidDevice,
  type SimulatorState,
  type StreamConfig,
  type StreamOption,
} from '../shared/types.ts';
import type { FrameController } from './host.ts';
import {
  STREAM_PRESETS,
  createStreamConfigDispatcher,
  formatStreamTooltip,
  formatStreamTriggerLabel,
  resolveStoredStreamConfig,
} from './stream-controller.ts';
import { ensureStreamUiStyles } from './stream-style.ts';

const SVG_NS = 'http://www.w3.org/2000/svg';
const CHEVRON_PATH = 'M12 13.172l4.95-4.95 1.414 1.414L12 16 5.636 9.636 7.05 8.222z';
const CHECK_PATH = 'M10 15.172l9.192-9.193 1.415 1.414L10 18l-6.364-6.364 1.414-1.414z';
const SLIDERS_PATH =
  'M3 5h5V3.5h3V5h10v2H11v1.5H8V7H3V5zm0 6h11V9.5h3V11h4v2h-4v1.5h-3V13H3v-2zm0 6h3v-1.5h3V17h12v2H9v1.5H6V19H3v-2z';
const CLOSE_PATH =
  'M12 10.586l4.95-4.95 1.414 1.414-4.95 4.95 4.95 4.95-1.414 1.414-4.95-4.95-4.95 4.95-1.414-1.414 4.95-4.95-4.95-4.95L7.05 5.636z';

// Remixicon 4.9.1 line icon paths (matching @openchamber/sdk/dist/ui/icons.js)
type HardwareIconName =
  | 'back'
  | 'home'
  | 'recents'
  | 'rotate'
  | 'moon'
  | 'sun'
  | 'power'
  | 'frame';

const HARDWARE_ICON_PATHS: Record<HardwareIconName, string> = {
  // Arrows/arrow-left-s-line
  back: 'M10.8284 12.0007L15.7782 16.9504L14.364 18.3646L8 12.0007L14.364 5.63672L15.7782 7.05093L10.8284 12.0007Z',
  // Buildings/home-5-line
  home: 'M13 19H19V9.97815L12 4.53371L5 9.97815V19H11V13H13V19ZM21 20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V9.48907C3 9.18048 3.14247 8.88917 3.38606 8.69972L11.3861 2.47749C11.7472 2.19663 12.2528 2.19663 12.6139 2.47749L20.6139 8.69972C20.8575 8.88917 21 9.18048 21 9.48907V20Z',
  // System/checkbox-blank-line
  recents:
    'M4 3H20C20.5523 3 21 3.44772 21 4V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V4C3 3.44772 3.44772 3 4 3ZM5 5V19H19V5H5Z',
  // Design/clockwise-line
  rotate:
    'M20 10.5858L21.8284 8.75736L23.2426 10.1716L19 14.4142L14.7574 10.1716L16.1716 8.75736L18 10.5858V8C18 6.34315 16.6569 5 15 5H11V3H15C17.7614 3 20 5.23858 20 8V10.5858ZM13 9C13.5523 9 14 9.44772 14 10V20C14 20.5523 13.5523 21 13 21H3C2.44772 21 2 20.5523 2 20V10C2 9.44772 2.44772 9 3 9H13ZM12 11H4V19H12V11Z',
  // Weather/moon-line
  moon: 'M10 7C10 10.866 13.134 14 17 14C18.9584 14 20.729 13.1957 21.9995 11.8995C22 11.933 22 11.9665 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C12.0335 2 12.067 2 12.1005 2.00049C10.8043 3.27098 10 5.04157 10 7ZM4 12C4 16.4183 7.58172 20 12 20C15.0583 20 17.7158 18.2839 19.062 15.7621C18.3945 15.9187 17.7035 16 17 16C12.0294 16 8 11.9706 8 7C8 6.29648 8.08133 5.60547 8.2379 4.938C5.71611 6.28423 4 8.9417 4 12Z',
  // Weather/sun-line
  sun: 'M12 18C8.68629 18 6 15.3137 6 12C6 8.68629 8.68629 6 12 6C15.3137 6 18 8.68629 18 12C18 15.3137 15.3137 18 12 18ZM12 16C14.2091 16 16 14.2091 16 12C16 9.79086 14.2091 8 12 8C9.79086 8 8 9.79086 8 12C8 14.2091 9.79086 16 12 16ZM11 1H13V4H11V1ZM11 20H13V23H11V20ZM3.51472 4.92893L4.92893 3.51472L7.05025 5.63604L5.63604 7.05025L3.51472 4.92893ZM16.9497 18.364L18.364 16.9497L20.4853 19.0711L19.0711 20.4853L16.9497 18.364ZM19.0711 3.51472L20.4853 4.92893L18.364 7.05025L16.9497 5.63604L19.0711 3.51472ZM5.63604 16.9497L7.05025 18.364L4.92893 20.4853L3.51472 19.0711L5.63604 16.9497ZM23 11V13H20V11H23ZM4 11V13H1V11H4Z',
  // Device/shut-down-line
  power:
    'M6.26489 3.80698L7.41191 5.44558C5.34875 6.89247 4 9.28873 4 12C4 16.4183 7.58172 20 12 20C16.4183 20 20 16.4183 20 12C20 9.28873 18.6512 6.89247 16.5881 5.44558L17.7351 3.80698C20.3141 5.61559 22 8.61091 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 8.61091 3.68594 5.61559 6.26489 3.80698ZM11 12V2H13V12H11Z',
  // Device/smartphone-line
  frame:
    'M7 4V20H17V4H7ZM6 2H18C18.5523 2 19 2.44772 19 3V21C19 21.5523 18.5523 22 18 22H6C5.44772 22 5 21.5523 5 21V3C5 2.44772 5.44772 2 6 2ZM12 17C12.5523 17 13 17.4477 13 18C13 18.5523 12.5523 19 12 19C11.4477 19 11 18.5523 11 18C11 17.4477 11.4477 17 12 17Z',
};

interface IconButtonProps {
  readonly label: string;
  readonly icon: HardwareIconName;
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly disabled?: boolean;
  readonly loading?: boolean;
  readonly pressed?: boolean;
  readonly title?: string;
  readonly onClick: () => void;
}

function mountIconButton(root: Element, initial: IconButtonProps): Handle<IconButtonProps> {
  let props = initial;
  let renderedIcon: HardwareIconName | null = null;
  let iconNode: SVGSVGElement | null = null;

  const node = document.createElement('button');
  node.type = 'button';
  node.className = 'oc-sdk oc-sdk-btn oc-icon-btn';

  const labelEl = document.createElement('span');
  node.append(labelEl);
  root.append(node);

  const paint = () => {
    node.dataset.variant = props.variant ?? 'outline';
    node.dataset.size = props.size ?? 'xs';
    node.disabled = Boolean(props.disabled) || Boolean(props.loading);
    node.dataset.loading = props.loading ? 'true' : 'false';
    node.setAttribute('aria-busy', props.loading ? 'true' : 'false');
    if (props.pressed === undefined) {
      node.removeAttribute('aria-pressed');
    } else {
      node.setAttribute('aria-pressed', props.pressed ? 'true' : 'false');
    }
    if (props.title) {
      if (node.title !== props.title) node.title = props.title;
    } else if (node.hasAttribute('title')) {
      node.removeAttribute('title');
    }
    if (props.icon !== renderedIcon) {
      const nextIcon = makeSdkIcon(HARDWARE_ICON_PATHS[props.icon], 13, 'oc-icon-btn-svg');
      if (iconNode) {
        iconNode.replaceWith(nextIcon);
      } else {
        node.prepend(nextIcon);
      }
      iconNode = nextIcon;
      renderedIcon = props.icon;
    }
    if (labelEl.textContent !== props.label) {
      labelEl.textContent = props.label;
    }
  };

  const onClick = () => {
    if (props.disabled || props.loading) return;
    props.onClick();
  };

  node.addEventListener('click', onClick);
  paint();

  return {
    update: (next) => {
      props = { ...props, ...next };
      paint();
    },
    dispose: () => {
      node.removeEventListener('click', onClick);
      node.remove();
    },
  };
}

function streamConfigToStorage(cfg: StreamConfig) {
  return {
    maxSize: cfg.maxSize,
    maxFps: cfg.maxFps,
    bitRate: cfg.bitRate,
    codec: cfg.codec,
    jpegQ: cfg.jpegQ,
  };
}

let nextStreamDomId = 0;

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
  readonly onStreamDrawerToggle?: (open: boolean) => void;
}

export interface ToolbarHandle {
  readonly update: (state: SimulatorState) => void;
  readonly isExtrasOpen: () => boolean;
  readonly isStreamDrawerOpen: () => boolean;
}

export function createToolbar(
  container: HTMLElement,
  ctrl: FrameController,
  options: ToolbarOptions = {},
): ToolbarHandle {
  ensureStreamUiStyles(document);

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
  const streamBox = document.createElement('div');
  streamBox.className = 'oc-slot-stream';
  const extrasToggleBox = document.createElement('div');
  actGroup.append(rotateBox, darkBox, lockBox);
  if (options.showFrameToggle) actGroup.append(frameBox);
  actGroup.append(streamBox, extrasToggleBox);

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

  // Inline expandable stream settings drawer (shared identically across panel & page)
  const streamDrawerId = `oc-stream-drawer-${++nextStreamDomId}`;
  const streamDrawer = document.createElement('section');
  streamDrawer.id = streamDrawerId;
  streamDrawer.className = 'oc-sdk oc-stream-drawer';
  streamDrawer.setAttribute('aria-label', 'Stream settings');
  streamDrawer.style.display = 'none';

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
    wrap.append(row, deviceDrawer, streamDrawer, extrasRow);
  } else {
    const tcpPair = document.createElement('div');
    tcpPair.className = 'oc-extra-pair';
    tcpInputBox.className = 'oc-extra-field';
    tcpBtnBox.className = 'oc-extra-btn';
    tcpPair.append(tcpInputBox, tcpBtnBox);
    extrasRow.append(tcpPair);
    wrap.append(row, streamDrawer, extrasRow);
  }

  container.append(wrap);

  let latest: SimulatorState | null = null;
  let extrasOpen = false;
  let deviceDrawerOpen = false;
  let streamDrawerOpen = false;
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

  function queueStorageOp(op: () => Promise<void>): Promise<void> {
    const run = storageQueue.then(async () => {
      await op().catch(() => undefined);
    });
    storageQueue = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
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
  let streamTriggerBtn: HTMLButtonElement | null = null;

  function setExtrasOpen(open: boolean): void {
    if (extrasOpen === open) return;
    extrasOpen = open;
    extrasRow.style.display = extrasOpen ? 'flex' : 'none';
    extrasToggleBtn.update({ variant: extrasOpen ? 'secondary' : 'ghost' });
    if (extrasOpen) {
      if (deviceDrawerOpen) setDeviceDrawerOpen(false);
      if (streamDrawerOpen) setStreamDrawerOpen(false);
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
      if (streamDrawerOpen) setStreamDrawerOpen(false);
      document.addEventListener('pointerdown', onOutsideDrawerPointerDown, true);
    } else {
      document.removeEventListener('pointerdown', onOutsideDrawerPointerDown, true);
    }
    options.onDrawerToggle?.(deviceDrawerOpen);
  }

  const onOutsideStreamPointerDown = (ev: PointerEvent) => {
    if (!streamDrawerOpen) return;
    const t = ev.target;
    if (t instanceof Node && (streamBox.contains(t) || streamDrawer.contains(t))) return;
    setStreamDrawerOpen(false);
  };

  const onStreamEscapeKey = (ev: KeyboardEvent) => {
    if (ev.key !== 'Escape' || !streamDrawerOpen) return;
    ev.preventDefault();
    const activeEl = document.activeElement;
    const insideDrawer = activeEl instanceof Node && streamDrawer.contains(activeEl);
    setStreamDrawerOpen(false);
    if (insideDrawer) {
      streamTriggerBtn?.focus();
    }
  };

  function setStreamDrawerOpen(open: boolean): void {
    if (streamDrawerOpen === open) return;
    streamDrawerOpen = open;
    streamDrawer.style.display = streamDrawerOpen ? 'flex' : 'none';
    streamTriggerBtn?.setAttribute('aria-expanded', streamDrawerOpen ? 'true' : 'false');
    if (streamDrawerOpen) {
      if (deviceDrawerOpen) setDeviceDrawerOpen(false);
      if (extrasOpen) setExtrasOpen(false);
      document.addEventListener('pointerdown', onOutsideStreamPointerDown, true);
      document.addEventListener('keydown', onStreamEscapeKey, true);
    } else {
      document.removeEventListener('pointerdown', onOutsideStreamPointerDown, true);
      document.removeEventListener('keydown', onStreamEscapeKey, true);
    }
    options.onStreamDrawerToggle?.(streamDrawerOpen);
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

  const backBtn = mountIconButton(backBox, {
    label: 'Back',
    icon: 'back',
    variant: 'outline',
    size: 'xs',
    title: 'Android Back',
    onClick: () => void ctrl.act('/button', targetBody({ name: 'back' })),
  });
  const homeBtn = mountIconButton(homeBox, {
    label: 'Home',
    icon: 'home',
    variant: 'outline',
    size: 'xs',
    title: 'Android Home',
    onClick: () => void ctrl.act('/button', targetBody({ name: 'home' })),
  });
  const recentsBtn = mountIconButton(recentsBox, {
    label: 'Recents',
    icon: 'recents',
    variant: 'outline',
    size: 'xs',
    title: 'Android Recents',
    onClick: () => void ctrl.act('/button', targetBody({ name: 'recents' })),
  });
  const rotateBtn = mountIconButton(rotateBox, {
    label: 'Rotate',
    icon: 'rotate',
    variant: 'outline',
    size: 'xs',
    title: 'Rotate screen',
    onClick: () => void ctrl.act('/rotate', targetBody()),
  });
  const darkBtn = mountIconButton(darkBox, {
    label: 'Dark',
    icon: 'moon',
    variant: 'outline',
    size: 'xs',
    title: 'Switch to Dark mode',
    onClick: () => void ctrl.act('/appearance', targetBody()),
  });
  const lockBtn = mountIconButton(lockBox, {
    label: 'Power',
    icon: 'power',
    variant: 'outline',
    size: 'xs',
    title: 'Power / Lock screen',
    onClick: () => void ctrl.act('/button', targetBody({ name: 'power' })),
  });
  const frameBtn = options.showFrameToggle
    ? mountIconButton(frameBox, {
        label: 'Frame',
        icon: 'frame',
        variant: 'outline',
        size: 'xs',
        title: 'Toggle device frame',
        onClick: () => {
          const next = !(latest?.framed ?? true);
          void ctrl.host.storage.set('framed', next).catch(() => undefined);
          void ctrl.act('/frame', { on: next });
        },
      })
    : null;

  const streamDispatcher = createStreamConfigDispatcher({
    getServerConfig: () => latest?.streamConfig ?? DEFAULT_STREAM_CONFIG,
    sendConfig: async (config: StreamConfig) => {
      const res = await ctrl.post('/stream-config', config);
      return res.ok;
    },
    persistConfig: (config: StreamConfig) => {
      void queueStorageOp(() =>
        ctrl.host.storage.set('streamConfig', streamConfigToStorage(config)),
      );
    },
    onChange: () => syncStreamUi(),
  });

  // Stream trigger button (replaces blind 1:1 / 1:2 / 1:3 cycle button)
  streamTriggerBtn = document.createElement('button');
  streamTriggerBtn.type = 'button';
  streamTriggerBtn.className = 'oc-sdk oc-stream-trigger';
  streamTriggerBtn.setAttribute('aria-expanded', 'false');
  streamTriggerBtn.setAttribute('aria-controls', streamDrawerId);
  streamTriggerBtn.dataset.applying = 'false';

  const streamTriggerSpinner = document.createElement('span');
  streamTriggerSpinner.className = 'oc-stream-spinner';
  streamTriggerSpinner.setAttribute('aria-hidden', 'true');

  const streamTriggerLabel = document.createElement('span');
  streamTriggerLabel.className = 'oc-stream-trigger-label';
  streamTriggerLabel.textContent = formatStreamTriggerLabel(DEFAULT_STREAM_CONFIG);

  streamTriggerBtn.append(
    makeSdkIcon(SLIDERS_PATH, 13, 'oc-stream-trigger-icon'),
    streamTriggerSpinner,
    streamTriggerLabel,
    makeSdkIcon(CHEVRON_PATH, 12, 'oc-stream-trigger-chevron'),
  );
  streamBox.append(streamTriggerBtn);

  // Build Stream Settings drawer DOM
  const streamHeader = document.createElement('div');
  streamHeader.className = 'oc-stream-header';

  const presetsWrap = document.createElement('div');
  presetsWrap.className = 'oc-stream-presets';
  const presetsLabel = document.createElement('span');
  presetsLabel.className = 'oc-stream-presets-label';
  presetsLabel.textContent = 'Presets';
  const presetGroupEl = document.createElement('div');
  presetGroupEl.className = 'oc-stream-preset-group';
  presetGroupEl.setAttribute('role', 'group');
  presetGroupEl.setAttribute('aria-label', 'Stream presets');

  const presetButtons = STREAM_PRESETS.map((preset) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'oc-stream-chip';
    btn.textContent = preset.label;
    btn.title = preset.summary;
    btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', () => {
      streamDispatcher.applyPreset(preset.id);
    });
    presetGroupEl.append(btn);
    return { id: preset.id, btn };
  });

  const customTagEl = document.createElement('span');
  customTagEl.className = 'oc-stream-custom-tag';
  customTagEl.textContent = 'Custom';
  customTagEl.style.display = 'none';

  presetsWrap.append(presetsLabel, presetGroupEl, customTagEl);

  const headerMeta = document.createElement('div');
  headerMeta.className = 'oc-stream-header-meta';

  const streamStatusEl = document.createElement('span');
  streamStatusEl.className = 'oc-stream-status';
  streamStatusEl.setAttribute('aria-live', 'polite');
  streamStatusEl.dataset.applying = 'false';
  const streamStatusSpinner = document.createElement('span');
  streamStatusSpinner.className = 'oc-stream-spinner';
  streamStatusSpinner.setAttribute('aria-hidden', 'true');
  const streamStatusText = document.createElement('span');
  streamStatusEl.append(streamStatusSpinner, streamStatusText);

  const streamCloseBtn = document.createElement('button');
  streamCloseBtn.type = 'button';
  streamCloseBtn.className = 'oc-stream-close';
  streamCloseBtn.setAttribute('aria-label', 'Close stream settings');
  streamCloseBtn.title = 'Close (Esc)';
  streamCloseBtn.append(makeSdkIcon(CLOSE_PATH, 14));
  streamCloseBtn.addEventListener('click', () => {
    setStreamDrawerOpen(false);
    streamTriggerBtn?.focus();
  });

  headerMeta.append(streamStatusEl, streamCloseBtn);
  streamHeader.append(presetsWrap, headerMeta);

  const streamGrid = document.createElement('div');
  streamGrid.className = 'oc-stream-grid';

  interface RadioGroupHandle<T> {
    readonly element: HTMLElement;
    readonly hintEl: HTMLSpanElement | null;
    readonly update: (selected: T) => void;
  }

  function createRadioGroup<T>(spec: {
    readonly label: string;
    readonly options: readonly StreamOption<T>[];
    readonly hint?: string;
    readonly fullSpan?: boolean;
    readonly optionTitle?: (opt: StreamOption<T>) => string | undefined;
    readonly onSelect: (value: T) => void;
  }): RadioGroupHandle<T> {
    const group = document.createElement('div');
    group.className = 'oc-stream-group';
    if (spec.fullSpan) group.dataset.span = 'full';

    const head = document.createElement('div');
    head.className = 'oc-stream-group-head';

    const labelId = `oc-stream-lbl-${++nextStreamDomId}`;
    const labelEl = document.createElement('span');
    labelEl.id = labelId;
    labelEl.className = 'oc-stream-label';
    labelEl.textContent = spec.label;
    head.append(labelEl);

    let hintEl: HTMLSpanElement | null = null;
    if (spec.hint !== undefined) {
      hintEl = document.createElement('span');
      hintEl.className = 'oc-stream-hint';
      hintEl.textContent = spec.hint;
      head.append(hintEl);
    }

    const chips = document.createElement('div');
    chips.className = 'oc-stream-chips';
    chips.setAttribute('role', 'radiogroup');
    chips.setAttribute('aria-labelledby', labelId);

    const buttons = spec.options.map((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'oc-stream-chip';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', 'false');
      btn.tabIndex = idx === 0 ? 0 : -1;
      btn.textContent = opt.label;
      const tip = spec.optionTitle?.(opt);
      if (tip) btn.title = tip;
      btn.addEventListener('click', () => {
        spec.onSelect(opt.value);
      });
      chips.append(btn);
      return { value: opt.value, btn };
    });

    chips.addEventListener('keydown', (ev) => {
      if (buttons.length === 0) return;
      const curIdx = buttons.findIndex((b) => b.btn === document.activeElement);
      if (curIdx === -1) return;
      let nextIdx = -1;
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') {
        nextIdx = (curIdx + 1) % buttons.length;
      } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') {
        nextIdx = curIdx <= 0 ? buttons.length - 1 : curIdx - 1;
      } else if (ev.key === 'Home') {
        nextIdx = 0;
      } else if (ev.key === 'End') {
        nextIdx = buttons.length - 1;
      }
      if (nextIdx !== -1) {
        ev.preventDefault();
        buttons[nextIdx]?.btn.focus();
      }
    });

    group.append(head, chips);

    return {
      element: group,
      hintEl,
      update: (selected: T) => {
        let matchedAny = false;
        for (const item of buttons) {
          const isSelected = item.value === selected;
          if (isSelected) matchedAny = true;
          item.btn.setAttribute('aria-checked', isSelected ? 'true' : 'false');
          item.btn.tabIndex = isSelected ? 0 : -1;
        }
        if (!matchedAny && buttons[0]) {
          buttons[0].btn.tabIndex = 0;
        }
      },
    };
  }

  const maxSizeGroup = createRadioGroup({
    label: 'Resolution',
    options: STREAM_MAX_SIZE_OPTIONS,
    onSelect: (maxSize) => streamDispatcher.applyPatch({ maxSize }),
  });
  const bitRateGroup = createRadioGroup({
    label: 'Bitrate',
    options: STREAM_BITRATE_OPTIONS,
    onSelect: (bitRate) => streamDispatcher.applyPatch({ bitRate }),
  });
  const fpsGroup = createRadioGroup({
    label: 'Frame rate',
    options: STREAM_FPS_OPTIONS,
    onSelect: (maxFps) => streamDispatcher.applyPatch({ maxFps }),
  });
  const codecGroup = createRadioGroup({
    label: 'Codec',
    options: STREAM_CODEC_OPTIONS,
    hint: 'WebCodecs on Page · H.265 uses server decode',
    optionTitle: (opt) =>
      opt.value === 'h265'
        ? 'Compact · server decode on Page'
        : 'Hardware WebCodecs decode on Page',
    onSelect: (codec) => streamDispatcher.applyPatch({ codec }),
  });
  const jpegQGroup = createRadioGroup({
    label: 'Panel JPEG',
    options: STREAM_JPEG_Q_OPTIONS,
    hint: 'Instant · no stream restart',
    fullSpan: true,
    onSelect: (jpegQ) => streamDispatcher.applyPatch({ jpegQ }),
  });

  streamGrid.append(
    maxSizeGroup.element,
    bitRateGroup.element,
    fpsGroup.element,
    codecGroup.element,
    jpegQGroup.element,
  );
  streamDrawer.append(streamHeader, streamGrid);

  streamTriggerBtn.addEventListener('click', () => {
    setStreamDrawerOpen(!streamDrawerOpen);
  });
  streamTriggerBtn.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && streamDrawerOpen) {
      ev.preventDefault();
      setStreamDrawerOpen(false);
    } else if (ev.key === 'ArrowDown' && !streamDrawerOpen) {
      ev.preventDefault();
      setStreamDrawerOpen(true);
      presetButtons[0]?.btn.focus();
    }
  });
  streamDrawer.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && streamDrawerOpen) {
      ev.preventDefault();
      setStreamDrawerOpen(false);
      streamTriggerBtn?.focus();
    }
  });

  function syncStreamUi(): void {
    const cfg = streamDispatcher.getEffectiveConfig();
    const applying = streamDispatcher.isApplying();
    const restarting = streamDispatcher.isRestarting();

    streamTriggerLabel.textContent = formatStreamTriggerLabel(cfg);
    if (streamTriggerBtn) {
      streamTriggerBtn.dataset.applying = applying ? 'true' : 'false';
      const tip = formatStreamTooltip(cfg, applying);
      streamTriggerBtn.title = tip;
      streamTriggerBtn.setAttribute('aria-label', tip);
    }

    const matchedPreset = matchingQualityPreset(cfg);
    for (const item of presetButtons) {
      item.btn.setAttribute('aria-pressed', matchedPreset === item.id ? 'true' : 'false');
    }
    customTagEl.style.display = matchedPreset === 'custom' ? '' : 'none';

    maxSizeGroup.update(cfg.maxSize);
    bitRateGroup.update(cfg.bitRate);
    fpsGroup.update(cfg.maxFps);
    codecGroup.update(cfg.codec);
    jpegQGroup.update(cfg.jpegQ);

    if (codecGroup.hintEl) {
      if (cfg.codec === 'h265') {
        codecGroup.hintEl.textContent = 'Compact · server decode on Page';
        codecGroup.hintEl.dataset.tone = 'info';
      } else {
        codecGroup.hintEl.textContent = 'WebCodecs on Page · H.265 uses server decode';
        delete codecGroup.hintEl.dataset.tone;
      }
    }

    streamStatusEl.dataset.applying = applying ? 'true' : 'false';
    if (applying) {
      streamStatusText.textContent = restarting ? 'Restarting stream…' : 'Updating JPEG…';
    } else if (latest?.stream.running && latest.stream.width > 0 && latest.stream.height > 0) {
      streamStatusText.textContent = `${latest.stream.width}×${latest.stream.height} · ${latest.stream.fps} fps`;
    } else if (latest?.active?.state === 'booted') {
      streamStatusText.textContent = 'Stream idle';
    } else {
      streamStatusText.textContent = 'Applies on next stream';
    }
  }

  syncStreamUi();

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
      const [savedStreamConfigRaw, savedQuality, savedFramed, savedDevice, savedTcpRaw] =
        await Promise.all([
          ctrl.host.storage.get('streamConfig'),
          ctrl.host.storage.get('quality'),
          options.showFrameToggle ? ctrl.host.storage.get('framed') : Promise.resolve(undefined),
          !options.onPickDevice ? ctrl.host.storage.get('selectedDevice') : Promise.resolve(undefined),
          ctrl.host.storage.get('savedTcpTargets'),
        ]);

      const storedStream = resolveStoredStreamConfig(savedStreamConfigRaw, savedQuality);
      if (storedStream.config && !streamDispatcher.hasUserEdited()) {
        if (storedStream.migratedFromLegacy) {
          const migrated = storedStream.config;
          await queueStorageOp(async () => {
            await ctrl.host.storage.set('streamConfig', streamConfigToStorage(migrated));
            await ctrl.host.storage.delete('quality');
          });
        }
        const currentConfig = ctrl.getState()?.streamConfig ?? state.streamConfig;
        if (!streamDispatcher.hasUserEdited() && !streamConfigEqual(storedStream.config, currentConfig)) {
          await ctrl.post('/stream-config', storedStream.config, { silent: true });
        }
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
    isStreamDrawerOpen: () => streamDrawerOpen,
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
      const isDark = state.appearance === 'dark';
      darkBtn.update({
        disabled: !booted,
        label: isDark ? 'Light' : 'Dark',
        icon: isDark ? 'sun' : 'moon',
        title: isDark ? 'Switch to Light mode' : 'Switch to Dark mode',
      });
      lockBtn.update({ disabled: !booted });
      frameBtn?.update({
        variant: state.framed ? 'secondary' : 'outline',
        pressed: state.framed,
      });
      syncStreamUi();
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
