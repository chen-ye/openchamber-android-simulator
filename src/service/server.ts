import { spawn } from 'node:child_process';
import http from 'node:http';
import {
  GUEST_REQUEST_RESPONSE_MAX,
  readSurfaceControlNotice,
  readSurfaceInputBatch,
  readSurfaceResizeRequest,
  SURFACE_AGENT_ACTIVE_HEADER,
  SURFACE_AGENT_HOLD_MS,
  SURFACE_CLIPBOARD_PATH,
  SURFACE_CONTROL_PATH,
  SURFACE_FRAME_MAX_BYTES,
  SURFACE_FRAME_PATH,
  SURFACE_FRAME_SEQ_HEADER,
  SURFACE_FRAME_WAIT_MS,
  SURFACE_HEIGHT_HEADER,
  SURFACE_INPUT_PATH,
  SURFACE_RESIZE_PATH,
  SURFACE_SEQ_HEADER,
  SURFACE_TITLE_HEADER,
  SURFACE_TITLE_MAX,
  SURFACE_WIDTH_HEADER,
  type JsonValue,
  type SurfaceController,
} from '@openchamber/sdk';
import {
  bootAvd,
  connectTcpDevice,
  discoverDevices,
  getAppearance,
  getRotation,
  installApk,
  openUrl,
  setAppearance,
  setRotation,
  shutdownDevice,
} from '../core/adb.ts';
import { executeAgentTool, withDeviceLock } from '../core/controller.ts';
import { resolveBinaries } from '../core/exec.ts';
import {
  canStopOrDisconnectDevice,
  findDeviceMatch,
  normalizeTcpAddress,
} from '../shared/devices.ts';
import { type AgentToolRequest } from '../shared/protocol.ts';
import {
  DEFAULT_STREAM_CONFIG,
  matchingQualityPreset,
  parseStreamConfigPatch,
  qualityStreamConfig,
  type AndroidDevice,
  type AppearanceMode,
  type PageFrame,
  type PageVideoResponse,
  type QualityPreset,
  type RotationDegrees,
  type SimulatorState,
  type StreamConfig,
} from '../shared/types.ts';
import {
  DeviceInputState,
  dispatchSurfaceEvents,
  injectAndroidKey,
  KEYCODE_APP_SWITCH,
  KEYCODE_BACK,
  KEYCODE_HOME,
  KEYCODE_POWER,
  KEYCODE_VOLUME_DOWN,
  KEYCODE_VOLUME_UP,
  rescaleEventsIfSameOrientation,
} from './input.ts';
import {
  AMOTION_ACTION_DOWN,
  AMOTION_ACTION_UP,
  encodeTextEvent,
  encodeTouchEvent,
} from './scrcpy.ts';
import { buildStatusView, resolveStatusAction } from './status.ts';
import { StreamManager } from './stream.ts';

export interface ServiceHostAdapter {
  readonly setInstructions: (directory: string | null, text: string) => Promise<unknown>;
  readonly emit: (topic: string, data?: JsonValue) => Promise<unknown>;
}

export interface SimulatorServiceDeps {
  readonly discoverDevices?: typeof discoverDevices;
  readonly bootAvd?: typeof bootAvd;
  readonly connectTcpDevice?: typeof connectTcpDevice;
  readonly shutdownDevice?: typeof shutdownDevice;
  readonly getAppearance?: typeof getAppearance;
  readonly setAppearance?: typeof setAppearance;
  readonly getRotation?: typeof getRotation;
  readonly setRotation?: typeof setRotation;
  readonly installApk?: typeof installApk;
  readonly openUrl?: typeof openUrl;
  readonly resolveBinaries?: typeof resolveBinaries;
  readonly executeAgentTool?: typeof executeAgentTool;
}

export interface SimulatorServiceOptions {
  readonly token: string;
  readonly host?: ServiceHostAdapter;
  readonly deps?: SimulatorServiceDeps;
}

export interface SimulatorServiceInstance {
  readonly server: http.Server;
  readonly refreshDevices: (
    syncMetadata?: boolean,
    options?: { readonly force?: boolean },
  ) => Promise<AndroidDevice[]>;
  readonly buildStateSnapshot: (targetId?: string | null) => SimulatorState;
  readonly stop: () => Promise<void>;
}

export function createSimulatorService(options: SimulatorServiceOptions): SimulatorServiceInstance {
  const { token, host } = options;
  const deps = {
    discoverDevices: options.deps?.discoverDevices ?? discoverDevices,
    bootAvd: options.deps?.bootAvd ?? bootAvd,
    connectTcpDevice: options.deps?.connectTcpDevice ?? connectTcpDevice,
    shutdownDevice: options.deps?.shutdownDevice ?? shutdownDevice,
    getAppearance: options.deps?.getAppearance ?? getAppearance,
    setAppearance: options.deps?.setAppearance ?? setAppearance,
    getRotation: options.deps?.getRotation ?? getRotation,
    setRotation: options.deps?.setRotation ?? setRotation,
    installApk: options.deps?.installApk ?? installApk,
    openUrl: options.deps?.openUrl ?? openUrl,
    resolveBinaries: options.deps?.resolveBinaries ?? resolveBinaries,
    executeAgentTool: options.deps?.executeAgentTool ?? executeAgentTool,
  };

  const streams = new StreamManager();
  const surfaceInputState = new DeviceInputState();
  const pageInputStates = new Map<string, DeviceInputState>();
  const bootingAvds = new Set<string>();
  const disconnectedTcpTargets = new Set<string>();
  const pendingConnects = new Map<string, Promise<string>>();
  const sessionSelections = new Map<string, string>();
  const appearanceBySerial = new Map<string, AppearanceMode>();
  const rotationBySerial = new Map<string, RotationDegrees>();
  const appearanceSyncedAt = new Map<string, number>();
  const rotationSyncedAt = new Map<string, number>();
  const METADATA_SYNC_TTL_MS = 10_000;

  let activeRefresh: {
    promise: Promise<AndroidDevice[]>;
    syncMetadata: boolean;
    force: boolean;
  } | null = null;

  let devicesCache: AndroidDevice[] = [];
  let selectedId: string | null = null;
  let streamConfig: StreamConfig = { ...DEFAULT_STREAM_CONFIG };
  let framed = true;
  let surfaceController: SurfaceController = 'none';
  let agentActiveUntil = 0;
  let nextAgentPointerId = 2n;
  let lastAction: { message: string; at: number } | null = null;
  let lastInstructionsText = '';

  const placeholderWaiters = new Set<() => void>();
  let lastPlaceholderKey = '';
  let lastPlaceholderSeq = 0;

  const MAX_PAGE_FRAME_RAW_BYTES = Math.floor((GUEST_REQUEST_RESPONSE_MAX - 512) * 0.75);

  function transcodePngToJpeg(pngBytes: Buffer, ffmpegBin: string | null): Promise<Buffer | null> {
    if (!ffmpegBin) return Promise.resolve(null);
    return new Promise((resolve) => {
      const proc = spawn(
        ffmpegBin,
        [
          '-v',
          'error',
          '-f',
          'image2pipe',
          '-vcodec',
          'png',
          '-i',
          'pipe:0',
          '-f',
          'image2pipe',
          '-vcodec',
          'mjpeg',
          '-q:v',
          '6',
          'pipe:1',
        ],
        { stdio: ['pipe', 'pipe', 'ignore'] },
      );
      const chunks: Buffer[] = [];
      let total = 0;
      let done = false;
      const finish = (res: Buffer | null) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve(res);
      };
      const timer = setTimeout(() => {
        try {
          proc.kill('SIGKILL');
        } catch {
          // ignore
        }
        finish(null);
      }, 3000);
      proc.stdout.on('data', (c: Buffer) => {
        total += c.length;
        if (total <= GUEST_REQUEST_RESPONSE_MAX) chunks.push(c);
      });
      proc.on('error', () => finish(null));
      proc.on('close', (code) => {
        if (code === 0 && chunks.length > 0 && total <= GUEST_REQUEST_RESPONSE_MAX) {
          finish(Buffer.concat(chunks, total));
        } else {
          finish(null);
        }
      });
      proc.stdin.on('error', () => finish(null));
      proc.stdin.end(pngBytes);
    });
  }

  function pageInputOf(serial: string): DeviceInputState {
    let st = pageInputStates.get(serial);
    if (!st) {
      st = new DeviceInputState();
      pageInputStates.set(serial, st);
    }
    return st;
  }

  function wakePlaceholderWaiters(): void {
    lastPlaceholderKey = '';
    for (const wake of placeholderWaiters) wake();
    placeholderWaiters.clear();
  }

  function noteAction(message: string): void {
    lastAction = { message, at: Date.now() };
  }

  function recordTcpDisconnected(
    serial: string,
    devicesSnapshot: readonly AndroidDevice[] = devicesCache,
  ): void {
    const matched = devicesSnapshot.find((d) => d.serial === serial || d.id === serial);
    if (!serial.includes(':') && matched?.transport !== 'tcp') return;
    const normalized = normalizeTcpAddress(serial);
    if (!normalized) return;
    disconnectedTcpTargets.add(normalized);
    if (host) {
      void host.emit('tcp-disconnected', { serial, normalized }).catch(() => undefined);
    }
  }

  function clearSelectedIfMatches(serial: string): void {
    if (!selectedId) return;
    if (selectedId === serial) {
      selectedId = null;
      return;
    }
    const norm = normalizeTcpAddress(serial);
    if (norm && normalizeTcpAddress(selectedId) === norm) {
      selectedId = null;
    }
  }

  function clearSessionSelectionsForSerial(
    serial: string,
    devicesSnapshot: readonly AndroidDevice[] = devicesCache,
  ): void {
    const norm = normalizeTcpAddress(serial);
    const matched = devicesSnapshot.find((d) => d.serial === serial || d.id === serial);
    const avdId = matched?.avdName ? `avd:${matched.avdName}` : null;
    for (const [sid, bound] of sessionSelections) {
      if (
        bound === serial ||
        (matched && bound === matched.id) ||
        (avdId && bound === avdId) ||
        (norm && normalizeTcpAddress(bound) === norm)
      ) {
        sessionSelections.delete(sid);
      }
    }
  }

  function clearDeviceMetadata(serial: string): void {
    appearanceBySerial.delete(serial);
    rotationBySerial.delete(serial);
    appearanceSyncedAt.delete(serial);
    rotationSyncedAt.delete(serial);
  }

  function pickActiveDevice(devices: readonly AndroidDevice[]): AndroidDevice | null {
    if (selectedId) {
      const match = findDeviceMatch(devices, selectedId);
      if (match) {
        if (selectedId !== match.id) selectedId = match.id;
        return match;
      }
    }
    const booted = devices.find((d) => d.state === 'booted');
    if (booted) {
      selectedId = booted.id;
      return booted;
    }
    const first = devices[0] ?? null;
    if (first) selectedId = first.id;
    return first;
  }

  async function updateAgentInstructions(devices: readonly AndroidDevice[]): Promise<void> {
    if (!host) return;
    const summary =
      devices.length === 0
        ? 'Android Simulator extension active; no AVDs or ADB devices currently detected.'
        : `Android Simulator devices (${devices.map((d) => `${d.avdName ?? d.serial ?? d.id} [${d.state}${d.serial ? `, ${d.serial}` : ''}]`).join('; ')}). Use android_device, android_input, and android_inspect tools.`;
    const text = summary.slice(0, 4000);
    if (text === lastInstructionsText) return;
    lastInstructionsText = text;
    await host.setInstructions(null, text).catch(() => undefined);
  }

  async function refreshDevices(
    syncMetadata = false,
    refreshOptions?: { readonly force?: boolean },
  ): Promise<AndroidDevice[]> {
    const force = Boolean(refreshOptions?.force);
    if (!force && activeRefresh) {
      if (syncMetadata) activeRefresh.syncMetadata = true;
      return activeRefresh.promise;
    }
    if (force) {
      while (activeRefresh) {
        try {
          await activeRefresh.promise;
        } catch {
          // ignore prior refresh error before forced re-query
        }
      }
    }

    const job: {
      promise: Promise<AndroidDevice[]>;
      syncMetadata: boolean;
      force: boolean;
    } = {
      promise: Promise.resolve([]),
      syncMetadata,
      force,
    };
    activeRefresh = job;

    const run = (async (): Promise<AndroidDevice[]> => {
      try {
        const next = await deps.discoverDevices(bootingAvds);
        devicesCache = next;
        pickActiveDevice(next);
        const bootedDevices = next.filter((d): d is AndroidDevice & { serial: string } =>
          Boolean(d.state === 'booted' && d.serial),
        );
        if (job.syncMetadata && bootedDevices.length > 0) {
          const now = Date.now();
          await Promise.all(
            bootedDevices.map(async (dev) => {
              const appSynced = appearanceSyncedAt.get(dev.serial);
              const rotSynced = rotationSyncedAt.get(dev.serial);
              const needApp =
                job.force || appSynced === undefined || now - appSynced >= METADATA_SYNC_TTL_MS;
              const needRot =
                job.force || rotSynced === undefined || now - rotSynced >= METADATA_SYNC_TTL_MS;
              if (!needApp && !needRot) return;
              const [app, rot] = await Promise.all([
                needApp ? deps.getAppearance(dev.serial) : Promise.resolve(undefined),
                needRot ? deps.getRotation(dev.serial) : Promise.resolve(undefined),
              ]);
              if (needApp) {
                if (app !== null && app !== undefined) appearanceBySerial.set(dev.serial, app);
                else appearanceBySerial.delete(dev.serial);
                appearanceSyncedAt.set(dev.serial, Date.now());
              }
              if (needRot && rot !== undefined) {
                rotationBySerial.set(dev.serial, rot);
                rotationSyncedAt.set(dev.serial, Date.now());
              }
            }),
          );
        }
        const bootedIds = new Set(bootedDevices.map((d) => d.serial));
        for (const d of next) {
          if (d.state === 'booted' && d.serial) {
            streams.get(d.serial)?.setTitle(d.label);
          }
        }
        for (const existing of [...pageInputStates.keys()]) {
          if (!bootedIds.has(existing)) pageInputStates.delete(existing);
        }
        for (const existing of [...appearanceBySerial.keys()]) {
          if (!bootedIds.has(existing)) appearanceBySerial.delete(existing);
        }
        for (const existing of [...rotationBySerial.keys()]) {
          if (!bootedIds.has(existing)) rotationBySerial.delete(existing);
        }
        for (const existing of [...appearanceSyncedAt.keys()]) {
          if (!bootedIds.has(existing)) appearanceSyncedAt.delete(existing);
        }
        for (const existing of [...rotationSyncedAt.keys()]) {
          if (!bootedIds.has(existing)) rotationSyncedAt.delete(existing);
        }
        void updateAgentInstructions(next);
        return next;
      } finally {
        if (activeRefresh === job) {
          activeRefresh = null;
        }
      }
    })();

    job.promise = run;
    return run;
  }

  function buildStateSnapshot(targetId?: string | null): SimulatorState {
    const bins = deps.resolveBinaries();
    const hasTarget = typeof targetId === 'string' && targetId.length > 0;
    const active = hasTarget
      ? findDeviceMatch(devicesCache, targetId)
      : pickActiveDevice(devicesCache);
    const stream = active?.serial ? streams.get(active.serial) : null;
    const activeSerial = active?.state === 'booted' ? active.serial : null;
    return {
      devices: devicesCache,
      selectedId: hasTarget ? (active?.id ?? null) : (active?.id ?? selectedId),
      active,
      stream: stream?.status() ?? {
        running: false,
        mode: 'off',
        width: active?.screenWidth ?? 0,
        height: active?.screenHeight ?? 0,
        fps: 0,
        error: null,
      },
      quality: matchingQualityPreset(streamConfig),
      streamConfig,
      framed,
      appearance: activeSerial ? (appearanceBySerial.get(activeSerial) ?? null) : null,
      rotation: activeSerial ? (rotationBySerial.get(activeSerial) ?? 0) : 0,
      agentActive: Date.now() < agentActiveUntil,
      toolsAvailable: {
        adb: Boolean(bins.adb),
        emulator: Boolean(bins.emulator),
        scrcpyServer: Boolean(bins.scrcpyServer),
        ffmpeg: Boolean(bins.ffmpeg),
      },
      lastAction,
      disconnectedTcpTargets: [...disconnectedTcpTargets],
    };
  }

  function resolveSerialTarget(bodySerial?: unknown): string {
    if (typeof bodySerial === 'string' && bodySerial.trim()) {
      const wanted = bodySerial.trim();
      const match = findDeviceMatch(devicesCache, wanted);
      if (match) {
        if (match.serial && match.state === 'booted') return match.serial;
        throw new Error(`Device "${wanted}" is not booted (state: ${match.state}).`);
      }
      if (wanted.startsWith('avd:')) {
        throw new Error(`AVD "${wanted.slice(4)}" is not booted.`);
      }
      return wanted;
    }
    const active = pickActiveDevice(devicesCache);
    if (!active?.serial || active.state !== 'booted') {
      throw new Error('No booted Android device selected.');
    }
    return active.serial;
  }

  function resolveShutdownTarget(bodyId?: unknown): string {
    if (typeof bodyId === 'string' && bodyId.trim()) {
      const wanted = bodyId.trim();
      const match = findDeviceMatch(devicesCache, wanted);
      if (match) {
        if (match.serial && canStopOrDisconnectDevice(match)) return match.serial;
        throw new Error(`Device "${wanted}" cannot be stopped or disconnected (state: ${match.state}).`);
      }
      if (wanted.startsWith('avd:')) {
        throw new Error(`AVD "${wanted.slice(4)}" is not running.`);
      }
      return wanted;
    }
    const active = pickActiveDevice(devicesCache);
    if (active?.serial && canStopOrDisconnectDevice(active)) {
      return active.serial;
    }
    throw new Error('No running emulator or TCP device selected.');
  }

  function sanitizeTitle(title: string): string {
    return title.replace(/[^\x20-\x7e]/g, '').slice(0, SURFACE_TITLE_MAX) || 'Android';
  }

  function readBody(req: http.IncomingMessage): Promise<string> {
    return new Promise((resolve, reject) => {
      let data = '';
      req.setEncoding('utf8');
      req.on('data', (chunk) => {
        data += chunk;
        if (data.length > 4 * 1024 * 1024) {
          reject(new Error('Body too large'));
          req.destroy();
        }
      });
      req.on('end', () => resolve(data));
      req.on('error', reject);
    });
  }

  async function readJsonObject(req: http.IncomingMessage): Promise<Record<string, unknown> | null> {
    const raw = await readBody(req);
    if (!raw.trim()) return {};
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
      return parsed as Record<string, unknown>;
    } catch {
      return null;
    }
  }

  function json(res: http.ServerResponse, status: number, body: unknown): void {
    const text = JSON.stringify(body);
    res.writeHead(status, {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    });
    res.end(text);
  }

  async function connectTcpDeduped(address: string): Promise<string> {
    const key = normalizeTcpAddress(address) || address.trim();
    const existing = pendingConnects.get(key);
    if (existing) return existing;
    const promise = deps.connectTcpDevice(address).finally(() => {
      pendingConnects.delete(key);
    });
    pendingConnects.set(key, promise);
    return promise;
  }

  async function handleSurfaceFrame(
    _req: http.IncomingMessage,
    res: http.ServerResponse,
    url: URL,
  ): Promise<void> {
    const after = Number.parseInt(url.searchParams.get('after') ?? '0', 10) || 0;
    const reqWait = Number.parseInt(url.searchParams.get('wait') ?? '0', 10) || 0;
    const waitMs = Math.max(0, Math.min(SURFACE_FRAME_WAIT_MS, reqWait));

    if (devicesCache.length === 0) {
      await refreshDevices(false);
    }

    const active = pickActiveDevice(devicesCache);
    const abortCtrl = new AbortController();
    res.on('close', () => abortCtrl.abort());

    if (!active || active.state !== 'booted' || !active.serial) {
      const title = active ? `${active.label} (${active.state})` : 'No Android device';
      const key = `${active?.id ?? 'none'}:${active?.state ?? 'none'}`;
      if (after === 0 || key !== lastPlaceholderKey || after < lastPlaceholderSeq) {
        const frame = streams.placeholderFrame(title);
        lastPlaceholderKey = key;
        lastPlaceholderSeq = frame.seq;
        const headers: Record<string, string | number> = {
          'Content-Type': frame.mime,
          'Content-Length': frame.bytes.length,
          'Cache-Control': 'no-store',
          [SURFACE_SEQ_HEADER]: String(frame.seq),
          [SURFACE_WIDTH_HEADER]: String(frame.width),
          [SURFACE_HEIGHT_HEADER]: String(frame.height),
          [SURFACE_TITLE_HEADER]: sanitizeTitle(frame.title),
        };
        res.writeHead(200, headers);
        res.end(frame.bytes);
        return;
      }

      if (waitMs > 0) {
        await new Promise<void>((resolve) => {
          const done = () => {
            clearTimeout(timer);
            placeholderWaiters.delete(done);
            abortCtrl.signal.removeEventListener('abort', done);
            resolve();
          };
          const timer = setTimeout(done, Math.min(waitMs, 4000));
          placeholderWaiters.add(done);
          abortCtrl.signal.addEventListener('abort', done, { once: true });
        });
      }
      res.writeHead(204).end();
      return;
    }

    const stream = streams.getOrCreate(active.serial, streamConfig, active.label);
    await stream.ensureStarted(streamConfig);
    stream.ensureJpegConsumer();
    const frame = await stream.waitForFrame(after, waitMs, abortCtrl.signal);
    if (!frame || frame.bytes.length > SURFACE_FRAME_MAX_BYTES) {
      res.writeHead(204).end();
      return;
    }

    const headers: Record<string, string | number> = {
      'Content-Type': frame.mime,
      'Content-Length': frame.bytes.length,
      'Cache-Control': 'no-store',
      [SURFACE_SEQ_HEADER]: String(frame.seq),
      [SURFACE_WIDTH_HEADER]: String(frame.width),
      [SURFACE_HEIGHT_HEADER]: String(frame.height),
      [SURFACE_TITLE_HEADER]: sanitizeTitle(frame.title),
    };
    if (Date.now() < agentActiveUntil) {
      headers[SURFACE_AGENT_ACTIVE_HEADER] = '1';
    }
    res.writeHead(200, headers);
    res.end(frame.bytes);
  }

  async function handleSurfaceInput(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
    const raw = await readBody(req);
    const batch = readSurfaceInputBatch(raw);
    if (!batch) {
      json(res, 400, { error: 'Invalid input batch' });
      return;
    }

    const active = pickActiveDevice(devicesCache);
    if (!active || active.state !== 'booted' || !active.serial) {
      json(res, 409, { error: 'No booted Android device' });
      return;
    }

    const stream = streams.get(active.serial);
    if (!stream) {
      json(res, 409, { error: 'No simulator picture yet' });
      return;
    }
    if (!stream.status().running) {
      await stream.ensureStarted(streamConfig);
    }
    const current = stream.current();
    if (current?.placeholder) {
      json(res, 409, { error: 'No simulator picture yet' });
      return;
    }
    const targetDims = stream.dimensions();
    if (!targetDims || targetDims.width <= 0 || targetDims.height <= 0) {
      json(res, 409, { error: 'No simulator picture yet' });
      return;
    }

    const clientSeqHeader = req.headers[SURFACE_FRAME_SEQ_HEADER];
    const clientSeq = typeof clientSeqHeader === 'string' ? Number.parseInt(clientSeqHeader, 10) : 0;
    if (clientSeq > 0 && current && current.seq > 0 && Math.abs(current.seq - clientSeq) > 120) {
      json(res, 409, { error: 'Stale frame' });
      return;
    }

    const srcDims =
      (clientSeq > 0 ? stream.dimensionsForSeq(clientSeq) : null) ??
      (current && !current.placeholder ? { width: current.width, height: current.height } : null) ??
      targetDims;
    const rescaled = rescaleEventsIfSameOrientation(
      batch.events,
      srcDims.width,
      srcDims.height,
      targetDims.width,
      targetDims.height,
    );
    if (!rescaled.ok) {
      json(res, 409, { error: 'Stale frame orientation' });
      return;
    }

    await dispatchSurfaceEvents({
      events: rescaled.events,
      session: stream.getScrcpySession(),
      serial: active.serial,
      screenWidth: targetDims.width,
      screenHeight: targetDims.height,
      state: surfaceInputState,
    });

    res.writeHead(204).end();
  }

  async function handlePageFrame(res: http.ServerResponse, url: URL): Promise<void> {
    const serialParam = url.searchParams.get('serial') ?? '';
    const after = Number.parseInt(url.searchParams.get('after') ?? '0', 10) || 0;
    const reqWait = Number.parseInt(url.searchParams.get('wait') ?? '0', 10) || 0;
    const waitMs = Math.max(0, Math.min(10_000, reqWait));

    if (devicesCache.length === 0) {
      await refreshDevices(false);
    }
    const target = devicesCache.find(
      (d) => d.id === serialParam || d.serial === serialParam,
    );
    if (!target || target.state !== 'booted' || !target.serial) {
      res.writeHead(204).end();
      return;
    }

    const abortCtrl = new AbortController();
    res.on('close', () => abortCtrl.abort());
    const stream = streams.getOrCreate(target.serial, streamConfig, target.label);
    await stream.ensureStarted(streamConfig);
    stream.ensureJpegConsumer();
    const frame = await stream.waitForFrame(after, waitMs, abortCtrl.signal);
    if (!frame) {
      res.writeHead(204).end();
      return;
    }

    let outBytes = frame.bytes;
    let outMime = frame.mime;
    if (outBytes.length > MAX_PAGE_FRAME_RAW_BYTES) {
      if (outMime === 'image/png') {
        const jpeg = await transcodePngToJpeg(outBytes, deps.resolveBinaries().ffmpeg);
        if (jpeg && jpeg.length <= MAX_PAGE_FRAME_RAW_BYTES) {
          outBytes = jpeg;
          outMime = 'image/jpeg';
        }
      }
      if (outBytes.length > MAX_PAGE_FRAME_RAW_BYTES) {
        const skipped: PageFrame = { seq: frame.seq, skipped: true };
        json(res, 200, skipped);
        return;
      }
    }

    const base64 = outBytes.toString('base64');
    const payload: PageFrame = {
      seq: frame.seq,
      mime: outMime,
      width: frame.width,
      height: frame.height,
      rotation: rotationBySerial.get(target.serial) ?? 0,
      data: base64,
    };
    const serialized = JSON.stringify(payload);
    if (Buffer.byteLength(serialized, 'utf8') > GUEST_REQUEST_RESPONSE_MAX) {
      const skipped: PageFrame = { seq: frame.seq, skipped: true };
      json(res, 200, skipped);
      return;
    }
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    });
    res.end(serialized);
  }

  async function handlePageVideo(res: http.ServerResponse, url: URL): Promise<void> {
    const serialParam = url.searchParams.get('serial') ?? '';
    const after = Number.parseInt(url.searchParams.get('after') ?? '0', 10) || 0;
    const reqWait = Number.parseInt(url.searchParams.get('wait') ?? '0', 10) || 0;
    const waitMs = Math.max(0, Math.min(10_000, reqWait));

    if (devicesCache.length === 0) {
      await refreshDevices(false);
    }
    const target = devicesCache.find(
      (d) => d.id === serialParam || d.serial === serialParam,
    );
    if (!target || target.state !== 'booted' || !target.serial) {
      res.writeHead(204).end();
      return;
    }

    const abortCtrl = new AbortController();
    res.on('close', () => abortCtrl.abort());
    const stream = streams.getOrCreate(target.serial, streamConfig, target.label);
    await stream.ensureStarted(streamConfig);
    const result = await stream.waitForVideo(after, waitMs, abortCtrl.signal);
    if (!result) {
      res.writeHead(204).end();
      return;
    }
    if (result.kind === 'jpeg-fallback') {
      const fallbackPayload: PageVideoResponse = {
        mode: 'jpeg-fallback',
        reason: result.reason,
      };
      json(res, 200, fallbackPayload);
      return;
    }

    const payload: PageVideoResponse = {
      mode: 'h264',
      reset: result.reset,
      codec: result.codec,
      width: result.width,
      height: result.height,
      rotation: rotationBySerial.get(target.serial) ?? 0,
      packets: result.packets.map((p) => ({
        seq: p.seq,
        keyframe: p.keyframe,
        timestampUs: p.timestampUs,
        data: p.raw.toString('base64'),
      })),
    };
    const serialized = JSON.stringify(payload);
    if (Buffer.byteLength(serialized, 'utf8') > GUEST_REQUEST_RESPONSE_MAX) {
      const fallbackPayload: PageVideoResponse = {
        mode: 'jpeg-fallback',
        reason: 'oversized-payload',
      };
      json(res, 200, fallbackPayload);
      return;
    }
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    });
    res.end(serialized);
  }

  async function handlePageInput(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
    const raw = await readBody(req);
    let parsed: { events?: unknown; width?: unknown; height?: unknown; serial?: unknown };
    try {
      parsed = JSON.parse(raw);
    } catch {
      json(res, 400, { error: 'Invalid JSON' });
      return;
    }
    const batch = readSurfaceInputBatch(JSON.stringify({ events: parsed.events }));
    if (!batch) {
      json(res, 400, { error: 'Invalid input batch' });
      return;
    }
    const serial = typeof parsed.serial === 'string' ? parsed.serial : '';
    const dev = devicesCache.find((d) => d.id === serial || d.serial === serial);
    if (!dev?.serial || dev.state !== 'booted') {
      json(res, 409, { error: 'Device is not booted' });
      return;
    }
    const stream = streams.get(dev.serial);
    if (!stream) {
      json(res, 409, { error: 'No stream frame' });
      return;
    }
    if (!stream.status().running) {
      await stream.ensureStarted(streamConfig);
    }
    const targetDims = stream.dimensions();
    if (!targetDims || targetDims.width <= 0 || targetDims.height <= 0) {
      json(res, 409, { error: 'No stream frame' });
      return;
    }
    const srcW = typeof parsed.width === 'number' && parsed.width > 0 ? parsed.width : targetDims.width;
    const srcH = typeof parsed.height === 'number' && parsed.height > 0 ? parsed.height : targetDims.height;
    const rescaled = rescaleEventsIfSameOrientation(
      batch.events,
      srcW,
      srcH,
      targetDims.width,
      targetDims.height,
    );
    if (!rescaled.ok) {
      json(res, 409, { error: 'Stale frame dimensions' });
      return;
    }
    await dispatchSurfaceEvents({
      events: rescaled.events,
      session: stream.getScrcpySession(),
      serial: dev.serial,
      screenWidth: targetDims.width,
      screenHeight: targetDims.height,
      state: pageInputOf(dev.serial),
    });
    res.writeHead(204).end();
  }

  async function route(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    const pathname = url.pathname;
    const method = req.method ?? 'GET';

    if (pathname === '/health') {
      json(res, 200, { ok: true });
      return;
    }

    if (method === 'GET' && pathname === SURFACE_FRAME_PATH) {
      await handleSurfaceFrame(req, res, url);
      return;
    }
    if (method === 'POST' && pathname === SURFACE_INPUT_PATH) {
      await handleSurfaceInput(req, res);
      return;
    }
    if (method === 'POST' && pathname === SURFACE_CONTROL_PATH) {
      const raw = await readBody(req);
      const notice = readSurfaceControlNotice(raw);
      if (!notice) {
        json(res, 400, { error: 'Invalid control notice' });
        return;
      }
      surfaceController = notice.controller;
      if (notice.controller !== 'user') {
        const active = pickActiveDevice(devicesCache);
        const activeStream = active?.serial ? streams.get(active.serial) : null;
        const dims = activeStream?.dimensions() ?? null;
        surfaceInputState.resetTouch(
          activeStream?.getScrcpySession() ?? null,
          dims?.width ?? 0,
          dims?.height ?? 0,
        );
      }
      res.writeHead(204).end();
      return;
    }
    if (method === 'POST' && pathname === SURFACE_RESIZE_PATH) {
      const raw = await readBody(req);
      if (!readSurfaceResizeRequest(raw)) {
        json(res, 400, { error: 'Invalid resize request' });
        return;
      }
      json(res, 400, { error: 'fixed size' });
      return;
    }
    if (method === 'GET' && pathname === SURFACE_CLIPBOARD_PATH) {
      const active = pickActiveDevice(devicesCache);
      const session = active?.serial ? streams.get(active.serial)?.getScrcpySession() ?? null : null;
      if (!session) {
        json(res, 404, { error: 'No active scrcpy session' });
        return;
      }
      const elapsed = Date.now() - surfaceInputState.lastCopyAt;
      if (elapsed >= 0 && elapsed < 150) {
        await new Promise((r) => setTimeout(r, 150 - elapsed));
      }
      const text = await session.fetchClipboard(700);
      if (!text) {
        json(res, 404, { error: 'Clipboard empty' });
        return;
      }
      json(res, 200, { text });
      return;
    }

    if (method === 'GET' && pathname === '/page/frame') {
      await handlePageFrame(res, url);
      return;
    }
    if (method === 'GET' && pathname === '/page/video') {
      await handlePageVideo(res, url);
      return;
    }
    if (method === 'POST' && pathname === '/page/input') {
      await handlePageInput(req, res);
      return;
    }

    if (method === 'GET' && pathname === '/state') {
      const refresh = url.searchParams.get('refresh') === '1';
      if (refresh || devicesCache.length === 0) {
        await refreshDevices(true);
      }
      json(res, 200, buildStateSnapshot(url.searchParams.get('id')));
      return;
    }

    if (method === 'POST' && pathname === '/select') {
      const body = await readJsonObject(req);
      if (!body) {
        json(res, 400, { error: 'Invalid JSON body', message: 'Invalid JSON body' });
        return;
      }
      await refreshDevices(false);
      if (typeof body.id === 'string' && body.id) {
        const match = findDeviceMatch(devicesCache, body.id);
        if (!match) {
          json(res, 404, { error: `Device not found: ${body.id}` });
          return;
        }
        selectedId = match.id;
        noteAction(`Selected ${match.label}`);
        wakePlaceholderWaiters();
        if (match.state === 'booted' && match.serial) {
          const [app, rot] = await Promise.all([
            deps.getAppearance(match.serial),
            deps.getRotation(match.serial),
          ]);
          if (app !== null) appearanceBySerial.set(match.serial, app);
          else appearanceBySerial.delete(match.serial);
          rotationBySerial.set(match.serial, rot);
          const now = Date.now();
          appearanceSyncedAt.set(match.serial, now);
          rotationSyncedAt.set(match.serial, now);
        }
      }
      json(res, 200, buildStateSnapshot());
      return;
    }

    if (method === 'POST' && pathname === '/connect') {
      const body = await readJsonObject(req);
      if (!body) {
        json(res, 400, { error: 'Invalid JSON body', message: 'Invalid JSON body' });
        return;
      }
      const rawAddress = typeof body.address === 'string' ? body.address.trim() : '';
      if (!rawAddress) {
        json(res, 400, {
          error: '"address" (host:port) is required.',
          message: '"address" (host:port) is required.',
        });
        return;
      }
      const normalized = normalizeTcpAddress(rawAddress);
      try {
        const msg = await connectTcpDeduped(normalized);
        disconnectedTcpTargets.delete(normalized);
        await refreshDevices(true, { force: true });
        const matched =
          findDeviceMatch(devicesCache, normalized) ?? findDeviceMatch(devicesCache, rawAddress);
        if (matched && body.select !== false) {
          selectedId = matched.id;
          if (
            matched.state === 'booted' &&
            matched.serial &&
            (!appearanceSyncedAt.has(matched.serial) || !rotationSyncedAt.has(matched.serial))
          ) {
            const [app, rot] = await Promise.all([
              deps.getAppearance(matched.serial),
              deps.getRotation(matched.serial),
            ]);
            if (app !== null) appearanceBySerial.set(matched.serial, app);
            else appearanceBySerial.delete(matched.serial);
            rotationBySerial.set(matched.serial, rot);
            const now = Date.now();
            appearanceSyncedAt.set(matched.serial, now);
            rotationSyncedAt.set(matched.serial, now);
          }
        }
        noteAction(msg);
        wakePlaceholderWaiters();
        json(res, 200, {
          ...buildStateSnapshot(),
          detail: msg,
          connectedAddress: matched?.serial ?? normalized,
          ...(matched ? { connectedId: matched.id } : {}),
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        json(res, 502, { error: message, message });
      }
      return;
    }

    if (method === 'POST' && pathname === '/boot') {
      const body = await readJsonObject(req);
      if (!body) {
        json(res, 400, { error: 'Invalid JSON body', message: 'Invalid JSON body' });
        return;
      }
      const id = typeof body.id === 'string' ? body.id : undefined;
      const bodyAvd = typeof body.avdName === 'string' ? body.avdName : undefined;
      await refreshDevices(false);
      let avdName = bodyAvd?.trim() || null;
      if (!avdName && id) {
        const match = devicesCache.find((d) => d.id === id || d.avdName === id);
        avdName = match?.avdName ?? (id.startsWith('avd:') ? id.slice(4) : null);
      }
      if (!avdName) {
        const active = pickActiveDevice(devicesCache);
        avdName = active?.avdName ?? null;
      }
      if (!avdName) {
        json(res, 400, { error: 'Select an AVD to boot.' });
        return;
      }
      bootingAvds.add(avdName);
      try {
        const booted = await deps.bootAvd(avdName, { headless: true });
        if (body.select !== false) selectedId = booted.id;
        noteAction(`Booted ${booted.label}`);
        await refreshDevices(true, { force: true });
        wakePlaceholderWaiters();
        json(res, 200, buildStateSnapshot());
      } finally {
        bootingAvds.delete(avdName);
      }
      return;
    }

    if (method === 'POST' && pathname === '/shutdown') {
      const body = await readJsonObject(req);
      if (!body) {
        json(res, 400, { error: 'Invalid JSON body', message: 'Invalid JSON body' });
        return;
      }
      let serial: string;
      try {
        serial = resolveShutdownTarget(body.id);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        json(res, 400, { error: message, message });
        return;
      }
      await streams.stop(serial);
      const msg = await deps.shutdownDevice(serial);
      recordTcpDisconnected(serial);
      clearSelectedIfMatches(serial);
      clearSessionSelectionsForSerial(serial);
      clearDeviceMetadata(serial);
      noteAction(msg);
      await refreshDevices(false, { force: true });
      wakePlaceholderWaiters();
      json(res, 200, buildStateSnapshot());
      return;
    }

    if (method === 'POST' && pathname === '/button') {
      const body = (await readJsonObject(req)) as { name?: string; id?: string } | null;
      if (!body) {
        json(res, 400, { error: 'Invalid JSON body', message: 'Invalid JSON body' });
        return;
      }
      let serial: string;
      try {
        serial = resolveSerialTarget(body.id);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        json(res, 400, { error: message, message });
        return;
      }
      const session = streams.get(serial)?.getScrcpySession() ?? null;
      const keyMap: Record<string, number> = {
        back: KEYCODE_BACK,
        home: KEYCODE_HOME,
        recents: KEYCODE_APP_SWITCH,
        power: KEYCODE_POWER,
        lock: KEYCODE_POWER,
        volume_up: KEYCODE_VOLUME_UP,
        volume_down: KEYCODE_VOLUME_DOWN,
      };
      const keycode = keyMap[String(body.name ?? '').toLowerCase()];
      if (!keycode) {
        json(res, 400, { error: `Unknown button: ${String(body.name)}` });
        return;
      }
      await injectAndroidKey(serial, keycode, session);
      noteAction(`Pressed ${body.name}`);
      json(res, 200, buildStateSnapshot(body.id));
      return;
    }

    if (method === 'POST' && pathname === '/rotate') {
      const body = (await readJsonObject(req)) as { id?: string; rotation?: RotationDegrees } | null;
      if (!body) {
        json(res, 400, { error: 'Invalid JSON body', message: 'Invalid JSON body' });
        return;
      }
      let serial: string;
      try {
        serial = resolveSerialTarget(body.id);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        json(res, 400, { error: message, message });
        return;
      }
      const nextRotation = await withDeviceLock(serial, () => deps.setRotation(serial, body.rotation));
      rotationBySerial.set(serial, nextRotation);
      rotationSyncedAt.set(serial, Date.now());
      noteAction(`Rotated to ${nextRotation}°`);
      json(res, 200, buildStateSnapshot(body.id));
      return;
    }

    if (method === 'POST' && pathname === '/appearance') {
      const body = (await readJsonObject(req)) as { id?: string; mode?: AppearanceMode } | null;
      if (!body) {
        json(res, 400, { error: 'Invalid JSON body', message: 'Invalid JSON body' });
        return;
      }
      let serial: string;
      try {
        serial = resolveSerialTarget(body.id);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        json(res, 400, { error: message, message });
        return;
      }
      const appliedAppearance = await withDeviceLock(serial, async () => {
        let curAppearance = appearanceBySerial.get(serial) ?? null;
        if (body.mode === undefined && curAppearance === null) {
          curAppearance = await deps.getAppearance(serial);
        }
        const nextMode: AppearanceMode =
          body.mode ?? (curAppearance === 'dark' ? 'light' : 'dark');
        return deps.setAppearance(serial, nextMode);
      });
      appearanceBySerial.set(serial, appliedAppearance);
      appearanceSyncedAt.set(serial, Date.now());
      noteAction(`Appearance: ${appliedAppearance}`);
      json(res, 200, buildStateSnapshot(body.id));
      return;
    }

    if (method === 'POST' && pathname === '/quality') {
      const body = (await readJsonObject(req)) as { value?: QualityPreset } | null;
      if (!body) {
        json(res, 400, { error: 'Invalid JSON body', message: 'Invalid JSON body' });
        return;
      }
      if (body.value === 'full' || body.value === 'balanced' || body.value === 'fast') {
        streamConfig = qualityStreamConfig(body.value);
        await streams.applyConfig(streamConfig);
        noteAction(`Stream quality: ${body.value}`);
      }
      json(res, 200, buildStateSnapshot(url.searchParams.get('id')));
      return;
    }

    if (method === 'POST' && pathname === '/stream-config') {
      const body = await readJsonObject(req);
      if (!body) {
        json(res, 400, { error: 'Invalid JSON body', message: 'Invalid JSON body' });
        return;
      }
      const patch = parseStreamConfigPatch(body);
      if (!patch) {
        const msg =
          'Invalid stream config patch: provide at least one valid field (maxSize, maxFps, bitRate, codec, jpegQ).';
        json(res, 400, { error: msg, message: msg });
        return;
      }
      streamConfig = { ...streamConfig, ...patch };
      await streams.applyConfig(streamConfig);
      const preset = matchingQualityPreset(streamConfig);
      noteAction(
        preset === 'custom'
          ? `Stream config: ${streamConfig.maxSize === 0 ? 'Native' : `${streamConfig.maxSize}p`} ${streamConfig.maxFps}fps ${streamConfig.codec.toUpperCase()}`
          : `Stream quality: ${preset}`,
      );
      json(res, 200, buildStateSnapshot(url.searchParams.get('id')));
      return;
    }

    if (method === 'POST' && pathname === '/frame') {
      const body = (await readJsonObject(req)) as { on?: boolean } | null;
      if (!body) {
        json(res, 400, { error: 'Invalid JSON body', message: 'Invalid JSON body' });
        return;
      }
      framed = body.on !== false;
      json(res, 200, buildStateSnapshot(url.searchParams.get('id')));
      return;
    }

    if (method === 'POST' && pathname === '/open-url') {
      const body = (await readJsonObject(req)) as { id?: string; url?: string } | null;
      if (!body) {
        json(res, 400, { error: 'Invalid JSON body', message: 'Invalid JSON body' });
        return;
      }
      let serial: string;
      try {
        serial = resolveSerialTarget(body.id);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        json(res, 400, { error: message, message });
        return;
      }
      const msg = await withDeviceLock(serial, () => deps.openUrl(serial, String(body.url ?? '')));
      noteAction(`Opened ${body.url}`);
      json(res, 200, { ...buildStateSnapshot(body.id), detail: msg });
      return;
    }

    if (method === 'POST' && pathname === '/install-apk') {
      const body = (await readJsonObject(req)) as { id?: string; apkPath?: string } | null;
      if (!body) {
        json(res, 400, { error: 'Invalid JSON body', message: 'Invalid JSON body' });
        return;
      }
      let serial: string;
      try {
        serial = resolveSerialTarget(body.id);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        json(res, 400, { error: message, message });
        return;
      }
      const msg = await withDeviceLock(serial, () =>
        deps.installApk(serial, String(body.apkPath ?? '')),
      );
      noteAction('Installed APK');
      json(res, 200, { ...buildStateSnapshot(body.id), detail: msg });
      return;
    }

    if (method === 'GET' && pathname === '/status') {
      await refreshDevices(false);
      json(res, 200, buildStatusView(buildStateSnapshot()));
      return;
    }

    if (method === 'POST' && pathname === '/status') {
      const body = (await readJsonObject(req)) as { id?: string } | null;
      if (!body) {
        json(res, 400, { error: 'Invalid JSON body', message: 'Invalid JSON body' });
        return;
      }
      const actionId = String(body.id ?? '');
      if (devicesCache.length === 0) {
        await refreshDevices(false);
      }
      const target = resolveStatusAction(actionId, devicesCache);
      if (!target) {
        json(res, 404, {
          error: 'Device is no longer available.',
          message: 'Device is no longer available.',
        });
        return;
      }
      if (target.kind === 'boot') {
        const avd = target.avdName;
        bootingAvds.add(avd);
        try {
          const booted = await deps.bootAvd(avd, { headless: true });
          selectedId = booted.id;
          wakePlaceholderWaiters();
        } finally {
          bootingAvds.delete(avd);
        }
      } else {
        const serial = target.serial;
        await streams.stop(serial);
        await deps.shutdownDevice(serial);
        recordTcpDisconnected(serial);
        clearSelectedIfMatches(serial);
        clearSessionSelectionsForSerial(serial);
        clearDeviceMetadata(serial);
        wakePlaceholderWaiters();
      }
      await refreshDevices(true, { force: true });
      json(res, 200, buildStatusView(buildStateSnapshot()));
      return;
    }

    if (method === 'POST' && pathname === '/agent/tool') {
      const reqBody = JSON.parse(await readBody(req)) as AgentToolRequest;
      agentActiveUntil = Date.now() + SURFACE_AGENT_HOLD_MS;
      const sessionId =
        typeof reqBody.sessionId === 'string' && reqBody.sessionId.trim()
          ? reqBody.sessionId.trim()
          : 'default';
      const sessionSelected = sessionSelections.get(sessionId) ?? null;
      const preToolDevices = devicesCache;
      let listRefreshed = false;
      const data = await deps.executeAgentTool(reqBody.tool, reqBody.input ?? {}, {
        preferredSerial: sessionSelected,
        bootingAvds,
        onSelectDevice: (id) => {
          sessionSelections.set(sessionId, id);
        },
        onBeforeShutdown: async (serial) => {
          await streams.stop(serial);
        },
        onBootStart: (avdName) => {
          bootingAvds.add(avdName);
        },
        onBootEnd: (avdName) => {
          bootingAvds.delete(avdName);
        },
        onDeviceListChanged: async () => {
          if (reqBody.tool === 'android_device' && reqBody.input?.action === 'connect') {
            const addr = String(reqBody.input.address ?? reqBody.input.serial ?? '').trim();
            const norm = normalizeTcpAddress(addr);
            if (norm) disconnectedTcpTargets.delete(norm);
          }
          listRefreshed = true;
          await refreshDevices(true, { force: true });
        },
        onScrcpyTap: async (serial, x, y, holdMs = 45) => {
          const stream = streams.get(serial);
          const session = stream?.getScrcpySession();
          const dims = stream?.dimensions() ?? null;
          if (!session || !dims || dims.width <= 0 || dims.height <= 0) return false;
          const dev = devicesCache.find((d) => d.serial === serial);
          let devW = dev?.screenWidth ?? 0;
          let devH = dev?.screenHeight ?? 0;
          if (devW > 0 && devH > 0 && (dims.width > dims.height) !== (devW > devH)) {
            [devW, devH] = [devH, devW];
          }
          const sx = devW > 0 ? Math.round((x / devW) * dims.width) : x;
          const sy = devH > 0 ? Math.round((y / devH) * dims.height) : y;
          const pointerId = nextAgentPointerId;
          nextAgentPointerId = nextAgentPointerId >= 9n ? 2n : nextAgentPointerId + 1n;
          const ok1 = session.sendControl(
            encodeTouchEvent({
              action: AMOTION_ACTION_DOWN,
              pointerId,
              x: sx,
              y: sy,
              screenWidth: dims.width,
              screenHeight: dims.height,
            }),
          );
          await new Promise((r) => setTimeout(r, Math.max(40, holdMs)));
          const ok2 = session.sendControl(
            encodeTouchEvent({
              action: AMOTION_ACTION_UP,
              pointerId,
              x: sx,
              y: sy,
              screenWidth: dims.width,
              screenHeight: dims.height,
            }),
          );
          return ok1 && ok2;
        },
        onScrcpyText: async (serial, text) => {
          const session = streams.get(serial)?.getScrcpySession();
          if (!session) return false;
          return session.sendControl(encodeTextEvent(text));
        },
        onScrcpyKey: async (serial, keycode) => {
          const session = streams.get(serial)?.getScrcpySession();
          if (!session) return false;
          await injectAndroidKey(serial, keycode, session);
          return true;
        },
      });
      if (data && typeof data === 'object') {
        const record = data as Record<string, unknown>;
        if (
          reqBody.tool === 'android_device' &&
          reqBody.input?.action === 'rotate' &&
          typeof record.serial === 'string' &&
          (record.rotation === 0 || record.rotation === 90 || record.rotation === 180 || record.rotation === 270)
        ) {
          rotationBySerial.set(record.serial, record.rotation);
          rotationSyncedAt.set(record.serial, Date.now());
        } else if (
          reqBody.tool === 'android_device' &&
          reqBody.input?.action === 'appearance' &&
          typeof record.serial === 'string' &&
          (record.appearance === 'light' || record.appearance === 'dark')
        ) {
          appearanceBySerial.set(record.serial, record.appearance);
          appearanceSyncedAt.set(record.serial, Date.now());
        } else if (
          reqBody.tool === 'android_device' &&
          reqBody.input?.action === 'shutdown' &&
          typeof record.serial === 'string'
        ) {
          const serial = record.serial;
          await streams.stop(serial);
          recordTcpDisconnected(serial, preToolDevices);
          clearSelectedIfMatches(serial);
          clearSessionSelectionsForSerial(serial, preToolDevices);
          clearDeviceMetadata(serial);
          wakePlaceholderWaiters();
          if (!listRefreshed) {
            await refreshDevices(true, { force: true });
          }
        }
      }
      json(res, 200, { ok: true, data });
      return;
    }

    json(res, 404, { error: `Not found: ${pathname}` });
  }

  const server = http.createServer((req, res) => {
    if (!token || req.headers.authorization !== `Bearer ${token}`) {
      res.writeHead(401).end();
      return;
    }
    route(req, res).catch((err) => {
      const message = err instanceof Error ? err.message : String(err);
      if (!res.headersSent) {
        json(res, 500, { error: message, message });
      } else {
        res.end();
      }
    });
  });

  // Note: `surfaceController` is tracked across control notices for diagnostics.
  void surfaceController;

  return {
    server,
    refreshDevices,
    buildStateSnapshot,
    stop: async () => {
      await streams.stopAll();
      await new Promise<void>((resolve) => {
        if (!server.listening) {
          resolve();
          return;
        }
        server.close(() => resolve());
      });
    },
  };
}
