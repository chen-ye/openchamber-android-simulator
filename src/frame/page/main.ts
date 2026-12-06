import type { SurfaceInputEvent } from '@openchamber/sdk';
import { GUEST_UI_LOOK_CSS, mountEmpty } from '@openchamber/sdk/ui';
import type {
  AndroidDevice,
  PageFrame,
  PageVideoResponse,
  SimulatorState,
  StreamCodec,
  StreamStatus,
} from '../../shared/types.ts';
import { startFrame, type FrameController } from '../host.ts';
import { createToolbar, type ToolbarHandle } from '../toolbar.ts';

const style = document.createElement('style');
style.textContent = GUEST_UI_LOOK_CSS;
document.head.append(style);

const MAX_TILES = 4;
const STORAGE_TILES_KEY = 'pageTiles';

const root = document.querySelector<HTMLElement>('#root')!;
const barEl = document.createElement('div');
barEl.className = 'oc-page-bar';
const tilesEl = document.createElement('div');
tilesEl.className = 'oc-tiles';
root.append(barEl, tilesEl);

const nativeFromBase64 = (
  Uint8Array as unknown as { fromBase64?: (b64: string) => Uint8Array<ArrayBuffer> }
).fromBase64;

function decodeBase64(b64: string): Uint8Array<ArrayBuffer> {
  if (typeof nativeFromBase64 === 'function') {
    return nativeFromBase64(b64);
  }
  const bin = window.atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

interface TileHandle {
  readonly element: HTMLElement;
  readonly getDeviceId: () => string;
  readonly setDeviceId: (id: string) => void;
  readonly setFocused: (focused: boolean) => void;
  readonly updateState: (state: SimulatorState) => void;
  readonly dispose: () => void;
}

function createTile(params: {
  initialDeviceId: string;
  ctrl: FrameController;
  onFocus: (tile: TileHandle) => void;
  onAdd: () => void;
  onClose: (tile: TileHandle) => void;
  canAdd: () => boolean;
  canClose: () => boolean;
}): TileHandle {
  const { ctrl } = params;
  let deviceId = params.initialDeviceId;
  let latestState: SimulatorState | null = null;
  let disposed = false;
  let pumpEpoch = 0;
  let seq = 0;
  let videoSeq = 0;
  let frameWidth = 0;
  let frameHeight = 0;
  let lastCssWidth = '';
  let lastCssHeight = '';
  let lastFramed: boolean | null = null;
  let lastBooted = false;
  let lastStreamCodec: StreamCodec | null = null;
  let lastStreamMode: StreamStatus['mode'] | null = null;
  let queue: SurfaceInputEvent[] = [];
  let flushScheduled = false;
  let inputInFlight = false;
  let inputEpoch = 0;
  let dragging = false;

  const canUseWebCodecs = (): boolean =>
    window.isSecureContext &&
    typeof window.VideoDecoder === 'function' &&
    typeof window.EncodedVideoChunk === 'function';

  let useWebCodecs = canUseWebCodecs();
  let webCodecsBroken = false;
  let serverFallbackReason: 'codec' | 'screencap' | 'oversized-idr' | 'oversized-payload' | null =
    null;
  let decoder: VideoDecoder | null = null;
  let decoderCodec = '';
  let decoderNeedKeyframe = true;
  let firstFrameGate: { readonly resolve: (ok: boolean) => void; readonly timer: number } | null = null;

  const el = document.createElement('div');
  el.className = 'oc-tile';
  el.tabIndex = 0;

  const titleEl = document.createElement('div');
  titleEl.className = 'oc-tile-title';

  const corner = document.createElement('div');
  corner.className = 'oc-tile-corner';
  const addBtn = document.createElement('button');
  addBtn.className = 'oc-mini-btn';
  addBtn.type = 'button';
  addBtn.textContent = '+';
  addBtn.title = 'Add simulator tile';
  addBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    params.onAdd();
  });

  const closeBtn = document.createElement('button');
  closeBtn.className = 'oc-mini-btn';
  closeBtn.type = 'button';
  closeBtn.textContent = '×';
  closeBtn.title = 'Close tile';
  closeBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    params.onClose(handle);
  });
  corner.append(addBtn, closeBtn);

  const stage = document.createElement('div');
  stage.className = 'oc-device-stage';

  const bezel = document.createElement('div');
  bezel.className = 'oc-bezel is-framed';

  const canvas = document.createElement('canvas');
  canvas.className = 'oc-screen-canvas';

  const hwSide = document.createElement('div');
  hwSide.className = 'oc-hw-side';
  const makeHwBtn = (cls: string, name: string, title: string) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `oc-hw-key ${cls}`;
    btn.title = title;
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      void ctrl.act('/button', { id: deviceId, name });
    });
    return btn;
  };
  hwSide.append(
    makeHwBtn('vol', 'volume_up', 'Volume Up'),
    makeHwBtn('vol', 'volume_down', 'Volume Down'),
    makeHwBtn('power', 'power', 'Power / Lock'),
  );

  bezel.append(canvas, hwSide);
  const emptyWrap = document.createElement('div');
  emptyWrap.className = 'oc-tile-empty';
  stage.append(bezel, emptyWrap);
  el.append(titleEl, corner, stage);

  let emptyMount: ReturnType<typeof mountEmpty> | null = null;

  function layoutCanvas(): void {
    if (frameWidth <= 0 || frameHeight <= 0) return;
    const rect = stage.getBoundingClientRect();
    const padX = bezel.classList.contains('is-framed') ? 38 : 16;
    const padY = bezel.classList.contains('is-framed') ? 54 : 24;
    const availW = Math.max(80, rect.width - padX);
    const availH = Math.max(80, rect.height - padY);
    const scale = Math.min(availW / frameWidth, availH / frameHeight);
    const nextW = `${Math.max(1, Math.floor(frameWidth * scale))}px`;
    const nextH = `${Math.max(1, Math.floor(frameHeight * scale))}px`;
    if (nextW !== lastCssWidth) {
      lastCssWidth = nextW;
      canvas.style.width = nextW;
    }
    if (nextH !== lastCssHeight) {
      lastCssHeight = nextH;
      canvas.style.height = nextH;
    }
  }

  const resizeObserver = new ResizeObserver(() => layoutCanvas());
  resizeObserver.observe(stage);

  function flushInput(): void {
    flushScheduled = false;
    if (disposed || inputInFlight || queue.length === 0 || frameWidth <= 0 || frameHeight <= 0) {
      if (disposed || frameWidth <= 0 || frameHeight <= 0) queue = [];
      return;
    }
    inputInFlight = true;
    const reqId = ++inputEpoch;
    const targetDevice = deviceId;
    const batch = queue.slice(0, 256);
    queue = queue.slice(256);
    void ctrl.host
      .serviceRequest({
        method: 'POST',
        path: '/page/input',
        body: JSON.stringify({
          serial: targetDevice,
          width: frameWidth,
          height: frameHeight,
          events: batch,
        }),
      })
      .catch(() => undefined)
      .finally(() => {
        if (reqId !== inputEpoch) return;
        inputInFlight = false;
        if (!disposed && queue.length > 0 && !flushScheduled) {
          flushInput();
        }
      });
  }

  function enqueueInput(ev: SurfaceInputEvent): void {
    const last = queue[queue.length - 1];
    if (
      ev.type === 'pointer' &&
      ev.action === 'move' &&
      last?.type === 'pointer' &&
      last.action === 'move'
    ) {
      queue[queue.length - 1] = ev;
    } else {
      queue.push(ev);
    }
    if (!flushScheduled && !inputInFlight) {
      flushScheduled = true;
      window.requestAnimationFrame(flushInput);
    }
  }

  function toFrameCoords(clientX: number, clientY: number): { x: number; y: number } {
    const rect = canvas.getBoundingClientRect();
    const rx = rect.width > 0 ? (clientX - rect.left) / rect.width : 0;
    const ry = rect.height > 0 ? (clientY - rect.top) / rect.height : 0;
    return {
      x: Math.max(0, Math.min(frameWidth - 1, Math.round(rx * frameWidth))),
      y: Math.max(0, Math.min(frameHeight - 1, Math.round(ry * frameHeight))),
    };
  }

  function modsOf(ev: MouseEvent | WheelEvent | KeyboardEvent) {
    return { alt: ev.altKey, ctrl: ev.ctrlKey, meta: ev.metaKey, shift: ev.shiftKey };
  }

  el.addEventListener('pointerdown', () => params.onFocus(handle));

  canvas.addEventListener('pointerdown', (ev) => {
    el.focus();
    if (ev.button !== 0 || frameWidth <= 0) return;
    dragging = true;
    canvas.setPointerCapture(ev.pointerId);
    const pt = toFrameCoords(ev.clientX, ev.clientY);
    enqueueInput({
      type: 'pointer',
      action: 'down',
      x: pt.x,
      y: pt.y,
      button: ev.button,
      buttons: ev.buttons,
      modifiers: modsOf(ev),
    });
  });

  canvas.addEventListener('pointermove', (ev) => {
    if (!dragging || frameWidth <= 0) return;
    const pt = toFrameCoords(ev.clientX, ev.clientY);
    enqueueInput({
      type: 'pointer',
      action: 'move',
      x: pt.x,
      y: pt.y,
      button: -1,
      buttons: ev.buttons,
      modifiers: modsOf(ev),
    });
  });

  const endDrag = (ev: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    const pt = toFrameCoords(ev.clientX, ev.clientY);
    enqueueInput({
      type: 'pointer',
      action: 'up',
      x: pt.x,
      y: pt.y,
      button: ev.button,
      buttons: ev.buttons,
      modifiers: modsOf(ev),
    });
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  canvas.addEventListener(
    'wheel',
    (ev) => {
      ev.preventDefault();
      if (frameWidth <= 0) return;
      const pt = toFrameCoords(ev.clientX, ev.clientY);
      enqueueInput({
        type: 'wheel',
        x: pt.x,
        y: pt.y,
        deltaX: ev.deltaX,
        deltaY: ev.deltaY,
        modifiers: modsOf(ev),
      });
    },
    { passive: false },
  );

  el.addEventListener('keydown', (ev) => {
    if (ev.target !== el) return;
    if (ev.key.length === 1 && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
      enqueueInput({ type: 'text', text: ev.key });
      ev.preventDefault();
      return;
    }
    enqueueInput({
      type: 'key',
      action: 'down',
      key: ev.key,
      code: ev.code,
      keyCode: ev.keyCode,
      modifiers: modsOf(ev),
    });
  });

  el.addEventListener('keyup', (ev) => {
    if (ev.target !== el) return;
    if (ev.key.length === 1 && !ev.ctrlKey && !ev.metaKey && !ev.altKey) return;
    enqueueInput({
      type: 'key',
      action: 'up',
      key: ev.key,
      code: ev.code,
      keyCode: ev.keyCode,
      modifiers: modsOf(ev),
    });
  });

  el.addEventListener('paste', (ev) => {
    const text = ev.clipboardData?.getData('text/plain');
    if (text) {
      ev.preventDefault();
      enqueueInput({ type: 'text', text });
    }
  });

  function settleFirstFrameGate(ok: boolean): void {
    if (!firstFrameGate) return;
    const gate = firstFrameGate;
    firstFrameGate = null;
    window.clearTimeout(gate.timer);
    gate.resolve(ok);
  }

  function awaitFirstOutputOrError(timeoutMs = 500): Promise<boolean> {
    settleFirstFrameGate(false);
    return new Promise((resolve) => {
      const timer = window.setTimeout(() => {
        if (firstFrameGate?.timer === timer) {
          firstFrameGate = null;
          resolve(false);
        }
      }, timeoutMs);
      firstFrameGate = { resolve, timer };
    });
  }

  function closeDecoder(): void {
    settleFirstFrameGate(false);
    if (decoder) {
      try {
        if (decoder.state !== 'closed') {
          decoder.close();
        }
      } catch {
        // ignore close failure
      }
      decoder = null;
    }
    decoderCodec = '';
    decoderNeedKeyframe = true;
  }

  async function ensureConfiguredDecoder(codec: string, myEpoch: number): Promise<boolean> {
    if (decoder && decoder.state === 'configured' && decoderCodec === codec) {
      return true;
    }
    closeDecoder();
    if (!canUseWebCodecs()) return false;
    try {
      const cfg: VideoDecoderConfig = { codec, optimizeForLatency: true };
      const support = await window.VideoDecoder.isConfigSupported(cfg);
      if (disposed || myEpoch !== pumpEpoch || !support.supported) {
        return false;
      }
      const dec = new window.VideoDecoder({
        output: (vf) => {
          try {
            if (disposed || myEpoch !== pumpEpoch) return;
            const dw = vf.displayWidth || vf.codedWidth;
            const dh = vf.displayHeight || vf.codedHeight;
            if (dw <= 0 || dh <= 0) return;
            const dimsChanged = frameWidth !== dw || frameHeight !== dh;
            if (canvas.width !== dw || canvas.height !== dh) {
              canvas.width = dw;
              canvas.height = dh;
            }
            frameWidth = dw;
            frameHeight = dh;
            const ctx2d = canvas.getContext('2d');
            ctx2d?.drawImage(vf, 0, 0, dw, dh);
            if (dimsChanged) layoutCanvas();
            settleFirstFrameGate(true);
          } finally {
            vf.close();
          }
        },
        error: () => {
          settleFirstFrameGate(false);
          if (myEpoch === pumpEpoch) {
            webCodecsBroken = true;
            useWebCodecs = false;
            closeDecoder();
          }
        },
      });
      dec.configure(cfg);
      if (disposed || myEpoch !== pumpEpoch) {
        try {
          if (dec.state !== 'closed') dec.close();
        } catch {
          // ignore
        }
        return false;
      }
      decoder = dec;
      decoderCodec = codec;
      decoderNeedKeyframe = true;
      return true;
    } catch {
      closeDecoder();
      return false;
    }
  }

  async function pump(myEpoch: number): Promise<void> {
    while (!disposed && myEpoch === pumpEpoch) {
      if (document.visibilityState === 'hidden') {
        videoSeq = 0;
        decoderNeedKeyframe = true;
        await new Promise((r) => setTimeout(r, 400));
        continue;
      }
      const dev = latestState?.devices.find((d) => d.id === deviceId || d.serial === deviceId);
      if (!dev || dev.state !== 'booted') {
        await new Promise((r) => setTimeout(r, 600));
        continue;
      }
      const targetSerial = dev.serial ?? deviceId;
      try {
        if (useWebCodecs) {
          const wait = decoderNeedKeyframe ? 2000 : 8000;
          const res = await ctrl.host.serviceRequest({
            method: 'GET',
            path: `/page/video?serial=${encodeURIComponent(targetSerial)}&after=${videoSeq}&wait=${wait}`,
          });
          if (disposed || myEpoch !== pumpEpoch) break;
          if (!useWebCodecs) {
            closeDecoder();
            seq = 0;
            continue;
          }
          if (res.status === 204) continue;
          if (res.status !== 200) {
            await new Promise((r) => setTimeout(r, 400));
            continue;
          }
          const payload = JSON.parse(res.body) as PageVideoResponse;
          if (payload.mode === 'jpeg-fallback') {
            serverFallbackReason = payload.reason ?? 'codec';
            useWebCodecs = false;
            closeDecoder();
            seq = 0;
            continue;
          }
          if (payload.reset || decoderCodec !== payload.codec) {
            const ok = await ensureConfiguredDecoder(payload.codec, myEpoch);
            if (disposed || myEpoch !== pumpEpoch) break;
            if (!ok) {
              webCodecsBroken = true;
              useWebCodecs = false;
              closeDecoder();
              seq = 0;
              continue;
            }
            decoderNeedKeyframe = true;
          }
          const gatePromise = decoderNeedKeyframe ? awaitFirstOutputOrError(500) : null;
          for (const pkt of payload.packets) {
            if (!decoder || decoder.state !== 'configured' || !useWebCodecs) break;
            if (decoderNeedKeyframe && !pkt.keyframe) continue;
            decoderNeedKeyframe = false;
            try {
              const data = decodeBase64(pkt.data);
              decoder.decode(
                new window.EncodedVideoChunk({
                  type: pkt.keyframe ? 'key' : 'delta',
                  timestamp: pkt.timestampUs,
                  data,
                }),
              );
              videoSeq = pkt.seq;
            } catch {
              webCodecsBroken = true;
              useWebCodecs = false;
              closeDecoder();
              seq = 0;
              break;
            }
          }
          if (gatePromise) {
            await gatePromise;
            if (disposed || myEpoch !== pumpEpoch) break;
            if (!useWebCodecs || !decoder || decoder.state === 'closed') {
              webCodecsBroken = true;
              useWebCodecs = false;
              closeDecoder();
              seq = 0;
              continue;
            }
          }
          continue;
        }

        const res = await ctrl.host.serviceRequest({
          method: 'GET',
          path: `/page/frame?serial=${encodeURIComponent(targetSerial)}&after=${seq}&wait=8000`,
        });
        if (disposed || myEpoch !== pumpEpoch) break;
        if (res.status === 204) continue;
        if (res.status !== 200) {
          await new Promise((r) => setTimeout(r, 400));
          continue;
        }
        const frame = JSON.parse(res.body) as PageFrame;
        if (frame.skipped) {
          seq = frame.seq;
          continue;
        }
        const bytes = decodeBase64(frame.data);
        if (disposed || myEpoch !== pumpEpoch) break;
        const blob = new Blob([bytes], { type: frame.mime });
        const bitmap = await window.createImageBitmap(blob);
        if (disposed || myEpoch !== pumpEpoch) {
          bitmap.close();
          break;
        }
        seq = frame.seq;
        const dimsChanged = frameWidth !== frame.width || frameHeight !== frame.height;
        if (canvas.width !== frame.width || canvas.height !== frame.height) {
          canvas.width = frame.width;
          canvas.height = frame.height;
        }
        frameWidth = frame.width;
        frameHeight = frame.height;
        const ctx2d = canvas.getContext('2d');
        ctx2d?.drawImage(bitmap, 0, 0, frame.width, frame.height);
        bitmap.close();
        if (dimsChanged) layoutCanvas();
      } catch {
        await new Promise((r) => setTimeout(r, 450));
      }
    }
  }

  void pump(pumpEpoch);

  function renderDevicePlaceholder(dev: AndroidDevice | null): void {
    const booted = dev?.state === 'booted';
    bezel.style.display = booted ? 'flex' : 'none';
    emptyWrap.style.display = booted ? 'none' : 'block';
    titleEl.textContent = dev ? dev.avdName ?? dev.model ?? dev.label : deviceId;
    addBtn.style.display = params.canAdd() ? '' : 'none';
    closeBtn.style.display = params.canClose() ? '' : 'none';

    if (!booted) {
      const title = dev ? `${dev.avdName ?? dev.label} is ${dev.state}` : 'No device selected';
      const body =
        dev?.state === 'booting'
          ? 'Waiting for Android to finish booting…'
          : dev?.avdName
            ? 'Click Boot to start this emulator.'
            : 'Pick another device from the toolbar.';
      const action =
        dev?.state === 'off' && dev.avdName
          ? {
              label: 'Boot',
              onClick: () => {
                void ctrl.act('/boot', { id: dev.id, avdName: dev.avdName, select: false });
              },
            }
          : undefined;
      if (!emptyMount) {
        emptyMount = mountEmpty(emptyWrap, { title, body, action });
      } else {
        emptyMount.update({ title, body, action });
      }
    }
  }

  const handle: TileHandle = {
    element: el,
    getDeviceId: () => deviceId,
    setDeviceId: (id: string) => {
      if (id === deviceId) return;
      pumpEpoch += 1;
      deviceId = id;
      seq = 0;
      videoSeq = 0;
      frameWidth = 0;
      frameHeight = 0;
      lastCssWidth = '';
      lastCssHeight = '';
      dragging = false;
      queue = [];
      flushScheduled = false;
      inputInFlight = false;
      inputEpoch += 1;
      closeDecoder();
      webCodecsBroken = false;
      serverFallbackReason = null;
      useWebCodecs = canUseWebCodecs();
      if (latestState) renderDevicePlaceholder(
        latestState.devices.find((d) => d.id === deviceId || d.serial === deviceId) ?? null,
      );
      void pump(pumpEpoch);
    },
    setFocused: (focused: boolean) => {
      el.classList.toggle('is-focused', focused);
    },
    updateState: (state: SimulatorState) => {
      latestState = state;
      const framedChanged = lastFramed !== state.framed;
      lastFramed = state.framed;
      bezel.classList.toggle('is-framed', state.framed);
      const dev = state.devices.find((d) => d.id === deviceId || d.serial === deviceId) ?? null;
      const bootedNow = dev?.state === 'booted';
      const becameBooted = bootedNow && !lastBooted;
      const nextCodec = state.streamConfig.codec;
      const nextMode = state.stream.mode;
      const switchedToH264 = lastStreamCodec === 'h265' && nextCodec === 'h264';
      const recoveredFromScreencap = lastStreamMode === 'screencap' && nextMode === 'scrcpy';
      const isKnownActiveScreencap = dev?.id === state.active?.id && nextMode === 'screencap';
      const canRecoverServerFallback =
        !webCodecsBroken &&
        nextCodec === 'h264' &&
        !isKnownActiveScreencap &&
        (switchedToH264 ||
          recoveredFromScreencap ||
          serverFallbackReason === 'codec' ||
          (serverFallbackReason === 'screencap' && nextMode === 'scrcpy'));
      lastStreamCodec = nextCodec;
      lastStreamMode = nextMode;
      if (!bootedNow && lastBooted) {
        seq = 0;
        videoSeq = 0;
        closeDecoder();
        webCodecsBroken = false;
        serverFallbackReason = null;
        useWebCodecs = canUseWebCodecs();
      } else if (bootedNow && !useWebCodecs && canUseWebCodecs() && canRecoverServerFallback) {
        pumpEpoch += 1;
        seq = 0;
        videoSeq = 0;
        closeDecoder();
        serverFallbackReason = null;
        useWebCodecs = true;
        void pump(pumpEpoch);
      }
      lastBooted = bootedNow;
      renderDevicePlaceholder(dev);
      if (framedChanged || becameBooted) {
        layoutCanvas();
      }
    },
    dispose: () => {
      disposed = true;
      pumpEpoch += 1;
      dragging = false;
      queue = [];
      flushScheduled = false;
      inputEpoch += 1;
      closeDecoder();
      resizeObserver.disconnect();
      emptyMount?.dispose();
      el.remove();
    },
  };

  return handle;
}

const tiles: TileHandle[] = [];
let focusedTile: TileHandle | null = null;
let toolbar: ToolbarHandle | null = null;
let initializedTiles = false;

function persistTiles(ctrl: FrameController): void {
  void ctrl.host.storage.set(
    STORAGE_TILES_KEY,
    tiles.map((t) => t.getDeviceId()),
  );
}

function setFocus(tile: TileHandle, ctrl: FrameController): void {
  if (focusedTile === tile) return;
  focusedTile = tile;
  for (const t of tiles) t.setFocused(t === tile);
  void ctrl.refresh(false);
}

function addTile(deviceId: string, ctrl: FrameController, state: SimulatorState | null): void {
  if (tiles.length >= MAX_TILES) return;
  const tile = createTile({
    initialDeviceId: deviceId,
    ctrl,
    onFocus: (t) => setFocus(t, ctrl),
    onAdd: () => {
      const s = ctrl.getState();
      const used = new Set(tiles.map((t) => t.getDeviceId()));
      const next =
        s?.devices.find((d) => !used.has(d.id))?.id ??
        s?.devices[0]?.id ??
        deviceId;
      addTile(next, ctrl, s);
      persistTiles(ctrl);
    },
    onClose: (t) => {
      if (tiles.length <= 1) return;
      const idx = tiles.indexOf(t);
      if (idx === -1) return;
      tiles.splice(idx, 1);
      t.dispose();
      if (focusedTile === t && tiles[0]) {
        setFocus(tiles[0], ctrl);
      }
      const s = ctrl.getState();
      if (s) for (const remaining of tiles) remaining.updateState(s);
      persistTiles(ctrl);
    },
    canAdd: () => tiles.length < MAX_TILES,
    canClose: () => tiles.length > 1,
  });
  tiles.push(tile);
  tilesEl.append(tile.element);
  if (!focusedTile) setFocus(tile, ctrl);
  if (state) {
    for (const t of tiles) t.updateState(state);
  }
}

const ctrl = startFrame({
  targetId: () => focusedTile?.getDeviceId() ?? null,
  onReady: (ctx) => {
    if (ctx.surface === 'popover') return;
    if (!toolbar) {
      toolbar = createToolbar(barEl, ctrl, {
        showFrameToggle: true,
        onPickDevice: (id) => {
          focusedTile?.setDeviceId(id);
          persistTiles(ctrl);
          void ctrl.refresh(false);
        },
      });
    }
  },
  onState: (state) => {
    if (ctrl.getReady()?.surface === 'popover') return;
    if (!initializedTiles) {
      initializedTiles = true;
      void ctrl.host.storage.get(STORAGE_TILES_KEY).then((saved: unknown) => {
        const ids = Array.isArray(saved)
          ? saved.filter((x): x is string => typeof x === 'string' && x.length > 0).slice(0, MAX_TILES)
          : [];
        const initial = ids.length > 0 ? ids : [state.active?.id ?? state.devices[0]?.id ?? 'default'];
        for (const id of initial) addTile(id, ctrl, state);
      });
    }
    toolbar?.update(state);
    for (const t of tiles) t.updateState(state);
  },
});
