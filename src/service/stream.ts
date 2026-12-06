import { statSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { screencapPng } from '../core/adb.ts';
import { resolveBinaries, type BinaryPaths } from '../core/exec.ts';
import {
  matchingQualityPreset,
  needsScrcpyRestart,
  qualityStreamConfig,
  streamConfigEqual,
  type QualityPreset,
  type StreamConfig,
  type StreamStatus,
} from '../shared/types.ts';
import {
  CODEC_ID_H264,
  CODEC_ID_HEVC,
  parseAvcCodecFromAnnexB,
  ScrcpySession,
  type ScrcpyClientCallbacks,
  type ScrcpySessionOptions,
} from './scrcpy.ts';

export const MAX_GOP_RAW_BYTES = 4 * 1024 * 1024;
export const DEFAULT_AVC_CODEC = 'avc1.42e01f';

export interface StoredVideoPacket {
  readonly seq: number;
  readonly keyframe: boolean;
  readonly timestampUs: number;
  readonly raw: Buffer;
}

export type VideoQueryResult =
  | {
      readonly kind: 'h264';
      readonly reset: boolean;
      readonly codec: string;
      readonly width: number;
      readonly height: number;
      readonly packets: readonly StoredVideoPacket[];
    }
  | { readonly kind: 'jpeg-fallback'; readonly reason: 'codec' | 'screencap' | 'oversized-idr' }
  | { readonly kind: 'wait' };

/**
 * Per-stream H.264 current-GOP accumulator with monotonic sequence numbers across
 * session restarts and tail-gating on > 4 MB overflow so reference chains stay valid.
 */
export class H264GopAccumulator {
  private nextVideoSeq = 0;
  private decoderResetSeq = 1;
  private basePts: bigint | null = null;
  private configHeader: Buffer | null = null;
  private codecString: string | null = null;
  private codecId = CODEC_ID_H264;
  private width = 0;
  private height = 0;
  private gopPackets: StoredVideoPacket[] = [];
  private gopStartSeq = 0;
  private gopBytes = 0;
  private gopOverflowed = false;
  private oversizedIdr = false;

  resetSession(width = 0, height = 0, codecId = CODEC_ID_H264): void {
    this.width = width;
    this.height = height;
    this.codecId = codecId;
    this.basePts = null;
    this.configHeader = null;
    this.codecString = null;
    this.gopPackets = [];
    this.gopStartSeq = 0;
    this.gopBytes = 0;
    this.gopOverflowed = false;
    this.oversizedIdr = false;
    this.decoderResetSeq = this.nextVideoSeq + 1;
  }

  pushPacket(pkt: {
    config: boolean;
    keyframe: boolean;
    pts: bigint;
    payload: Buffer;
    codecId: number;
    width: number;
    height: number;
  }): boolean {
    if (pkt.width > 0 && pkt.height > 0) {
      this.width = pkt.width;
      this.height = pkt.height;
    }
    if (pkt.codecId) {
      this.codecId = pkt.codecId;
    }

    if (pkt.config) {
      this.configHeader = pkt.payload;
      if (this.codecId === CODEC_ID_H264) {
        const parsed = parseAvcCodecFromAnnexB(pkt.payload);
        if (parsed) this.codecString = parsed;
      }
      return false;
    }

    if (this.codecId !== CODEC_ID_H264) {
      this.gopPackets = [];
      this.gopStartSeq = 0;
      this.gopBytes = 0;
      return true;
    }

    if (this.basePts === null) {
      this.basePts = pkt.pts;
    }
    const rawUs = Number(pkt.pts - this.basePts);
    const timestampUs = Number.isFinite(rawUs) && rawUs >= 0 ? rawUs : 0;

    if (pkt.keyframe) {
      const fullAu = this.configHeader
        ? Buffer.concat([this.configHeader, pkt.payload])
        : pkt.payload;
      if (!this.codecString) {
        const parsed = parseAvcCodecFromAnnexB(fullAu);
        if (parsed) this.codecString = parsed;
      }
      if (fullAu.length > MAX_GOP_RAW_BYTES) {
        this.oversizedIdr = true;
        this.gopPackets = [];
        this.gopStartSeq = 0;
        this.gopBytes = 0;
        this.gopOverflowed = false;
        this.decoderResetSeq = this.nextVideoSeq + 1;
        return true;
      }
      this.oversizedIdr = false;
      const seq = ++this.nextVideoSeq;
      this.gopPackets = [{ seq, keyframe: true, timestampUs, raw: fullAu }];
      this.gopStartSeq = seq;
      this.gopBytes = fullAu.length;
      this.gopOverflowed = false;
      return true;
    }

    if (this.oversizedIdr || this.gopOverflowed || this.gopPackets.length === 0) {
      return false;
    }
    if (this.gopBytes + pkt.payload.length > MAX_GOP_RAW_BYTES) {
      this.gopOverflowed = true;
      return false;
    }
    const seq = ++this.nextVideoSeq;
    this.gopPackets.push({ seq, keyframe: false, timestampUs, raw: pkt.payload });
    this.gopBytes += pkt.payload.length;
    return true;
  }

  replayPackets(): readonly StoredVideoPacket[] {
    return this.gopPackets;
  }

  isOverflowed(): boolean {
    return this.gopOverflowed;
  }

  query(afterSeq: number): VideoQueryResult {
    if (this.codecId !== CODEC_ID_H264) {
      return { kind: 'jpeg-fallback', reason: 'codec' };
    }
    if (this.oversizedIdr) {
      return { kind: 'jpeg-fallback', reason: 'oversized-idr' };
    }
    if (this.gopPackets.length === 0) {
      return { kind: 'wait' };
    }
    const K = this.gopStartSeq;
    const N = this.gopPackets[this.gopPackets.length - 1]!.seq;
    if (afterSeq === N) {
      return { kind: 'wait' };
    }
    const codec = this.codecString ?? DEFAULT_AVC_CODEC;
    const canDelta =
      afterSeq > 0 && afterSeq >= K - 1 && afterSeq >= this.decoderResetSeq && afterSeq < N;
    if (canDelta) {
      return {
        kind: 'h264',
        reset: false,
        codec,
        width: this.width,
        height: this.height,
        packets: this.gopPackets.filter((p) => p.seq > afterSeq),
      };
    }
    return {
      kind: 'h264',
      reset: true,
      codec,
      width: this.width,
      height: this.height,
      packets: this.gopPackets,
    };
  }
}

export interface EncodedFrame {
  readonly seq: number;
  readonly mime: 'image/jpeg' | 'image/png';
  readonly bytes: Buffer;
  readonly width: number;
  readonly height: number;
  readonly title: string;
  readonly placeholder: boolean;
}

// Pure Node CRC32 + solid RGBA PNG builder for idle/off placeholder frames
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    crc = CRC_TABLE[(crc ^ buf[i]!) & 0xff]! ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.allocUnsafe(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.allocUnsafe(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

export function buildSolidPng(width: number, height: number, rgbHex: number): Buffer {
  const r = (rgbHex >> 16) & 0xff;
  const g = (rgbHex >> 8) & 0xff;
  const b = rgbHex & 0xff;
  const stride = 1 + width * 4;
  const raw = Buffer.allocUnsafe(stride * height);
  for (let y = 0; y < height; y += 1) {
    const row = y * stride;
    raw[row] = 0; // filter None
    for (let x = 0; x < width; x += 1) {
      const p = row + 1 + x * 4;
      raw[p] = r;
      raw[p + 1] = g;
      raw[p + 2] = b;
      raw[p + 3] = 255;
    }
  }
  const ihdr = Buffer.allocUnsafe(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

const DEFAULT_PLACEHOLDER = buildSolidPng(360, 780, 0x18181b);

export interface JarCache {
  readonly get: (serial: string) => string | null;
  readonly set: (serial: string, key: string) => void;
  readonly delete: (serial: string) => void;
}

export interface DeviceStreamOptions {
  readonly jarCache?: JarCache;
  readonly resolveBinaries?: () => BinaryPaths;
  readonly createSession?: (
    serial: string,
    opts: ScrcpySessionOptions,
    callbacks: ScrcpyClientCallbacks,
    bins: BinaryPaths,
  ) => ScrcpySession;
  readonly screencapPng?: typeof screencapPng;
}

export function computeJarKey(jarPath: string | null): string | null {
  if (!jarPath) return null;
  try {
    const st = statSync(jarPath);
    return `${jarPath}:${st.size}:${st.mtimeMs}`;
  } catch {
    return jarPath;
  }
}

export class DeviceStream {
  readonly serial: string;
  private readonly allocSeq: () => number;
  private readonly jarCache?: JarCache;
  private readonly resolveBinariesFn: () => BinaryPaths;
  private readonly createSessionFn: (
    serial: string,
    opts: ScrcpySessionOptions,
    callbacks: ScrcpyClientCallbacks,
    bins: BinaryPaths,
  ) => ScrcpySession;
  private readonly screencapPngFn: typeof screencapPng;
  private config: StreamConfig;
  private title: string;
  private scrcpy: ScrcpySession | null = null;
  private fallbackTimer: NodeJS.Timeout | null = null;
  private idleTimer: NodeJS.Timeout | null = null;
  private mode: StreamStatus['mode'] = 'off';
  private error: string | null = null;
  private running = false;
  private latest: EncodedFrame | null = null;
  private streamDimensions: { width: number; height: number } | null = null;
  private lastDimensions: { width: number; height: number } | null = null;
  private readonly frameDimsBySeq = new Map<number, { width: number; height: number }>();
  private waiters = new Set<() => void>();
  private videoWaiters = new Set<() => void>();
  private frameTimestamps: number[] = [];
  private packetTimestamps: number[] = [];
  private lastViewerPollAt = 0;
  private lastJpegViewerAt = 0;
  private jpegActive = false;
  private lazyScreencapTimer: NodeJS.Timeout | null = null;
  private lifecycleQueue: Promise<void> = Promise.resolve();
  private pendingConfig: StreamConfig | null = null;
  private configCoalescePromise: Promise<void> | null = null;
  private configVersion = 0;
  private generation = 0;
  private readonly gop = new H264GopAccumulator();

  constructor(
    serial: string,
    configOrQuality: StreamConfig | QualityPreset,
    title: string,
    allocSeq: () => number,
    options: DeviceStreamOptions = {},
  ) {
    this.serial = serial;
    this.config =
      typeof configOrQuality === 'string'
        ? qualityStreamConfig(configOrQuality)
        : { ...configOrQuality };
    this.title = title;
    this.allocSeq = allocSeq;
    this.jarCache = options.jarCache;
    this.resolveBinariesFn = options.resolveBinaries ?? resolveBinaries;
    this.createSessionFn =
      options.createSession ??
      ((s, opts, callbacks, bins) => new ScrcpySession(s, opts, callbacks, bins));
    this.screencapPngFn = options.screencapPng ?? screencapPng;
  }

  getScrcpySession(): ScrcpySession | null {
    return this.scrcpy;
  }

  getConfig(): StreamConfig {
    return this.config;
  }

  getQuality(): QualityPreset | 'custom' {
    return matchingQualityPreset(this.config);
  }

  setTitle(title: string): void {
    this.title = title;
  }

  current(): EncodedFrame | null {
    return this.latest;
  }

  dimensions(): { width: number; height: number } | null {
    if (this.mode === 'scrcpy' && this.scrcpy) {
      const scDims = this.scrcpy.dimensions();
      if (scDims.width > 0 && scDims.height > 0) {
        return scDims;
      }
    }
    return (
      this.streamDimensions ??
      this.lastDimensions ??
      (this.latest ? { width: this.latest.width, height: this.latest.height } : null)
    );
  }

  dimensionsForSeq(seq: number): { width: number; height: number } | null {
    return (
      this.frameDimsBySeq.get(seq) ??
      (this.latest && this.latest.seq === seq
        ? { width: this.latest.width, height: this.latest.height }
        : null)
    );
  }

  private recordFrameDims(
    seq: number,
    width: number,
    height: number,
    updateStreamDims = true,
  ): void {
    if (width <= 0 || height <= 0) return;
    const dims = { width, height };
    if (updateStreamDims) {
      this.streamDimensions = dims;
      this.lastDimensions = dims;
    }
    this.frameDimsBySeq.set(seq, dims);
    while (this.frameDimsBySeq.size > 16) {
      const oldest = this.frameDimsBySeq.keys().next().value;
      if (oldest === undefined) break;
      this.frameDimsBySeq.delete(oldest);
    }
  }

  status(): StreamStatus {
    const now = Date.now();
    const sourceTimestamps =
      this.mode === 'scrcpy' ? this.packetTimestamps : this.frameTimestamps;
    const recent = sourceTimestamps.filter((t) => now - t <= 2000);
    if (this.mode === 'scrcpy') {
      this.packetTimestamps = recent;
    } else {
      this.frameTimestamps = recent;
    }
    const fps = recent.length > 0 ? Math.round((recent.length / 2) * 10) / 10 : 0;
    const dims = this.streamDimensions ?? (this.latest ? { width: this.latest.width, height: this.latest.height } : null);
    return {
      running: this.running,
      mode: this.mode,
      width: dims?.width ?? 0,
      height: dims?.height ?? 0,
      fps,
      error: this.error,
    };
  }

  touchViewer(): void {
    this.lastViewerPollAt = Date.now();
    this.ensureIdleCheck();
  }

  private wakeWaiters(): void {
    for (const wake of [...this.waiters]) wake();
  }

  private wakeVideoWaiters(): void {
    for (const wake of [...this.videoWaiters]) wake();
  }

  private stopLazyJpegConsumers(): void {
    this.jpegActive = false;
    this.scrcpy?.stopDecoder();
    if (this.lazyScreencapTimer) {
      clearInterval(this.lazyScreencapTimer);
      this.lazyScreencapTimer = null;
    }
    this.latest = null;
  }

  private startLazyScreencapLoop(gen: number): void {
    if (this.lazyScreencapTimer || gen !== this.generation || !this.running) return;
    let inFlight = false;
    const tick = async () => {
      if (inFlight || !this.running || !this.jpegActive || this.generation !== gen) return;
      inFlight = true;
      try {
        const png = await this.screencapPngFn(this.serial);
        if (!this.running || !this.jpegActive || this.generation !== gen) return;
        const w = png.length >= 24 ? png.readUInt32BE(16) : 1080;
        const h = png.length >= 24 ? png.readUInt32BE(20) : 2400;
        this.publishFrame('image/png', png, w, h, false);
      } catch {
        // ignore transient screencap error while scrcpy remains active
      } finally {
        inFlight = false;
      }
    };
    void tick();
    this.lazyScreencapTimer = setInterval(() => void tick(), 450);
    this.lazyScreencapTimer.unref();
  }

  private activateJpegBridge(): void {
    if (!this.jpegActive || this.mode !== 'scrcpy' || !this.scrcpy) return;
    const bins = this.resolveBinariesFn();
    if (bins.ffmpeg) {
      if (this.lazyScreencapTimer) {
        clearInterval(this.lazyScreencapTimer);
        this.lazyScreencapTimer = null;
      }
      this.scrcpy.ensureDecoder(this.gop.replayPackets(), { overflowed: this.gop.isOverflowed() });
    } else {
      this.startLazyScreencapLoop(this.generation);
    }
  }

  ensureJpegConsumer(): void {
    this.touchViewer();
    this.lastJpegViewerAt = Date.now();
    this.jpegActive = true;
    this.activateJpegBridge();
  }

  private ensureIdleCheck(): void {
    if (this.idleTimer) return;
    this.idleTimer = setInterval(() => {
      const now = Date.now();
      if (
        this.jpegActive &&
        this.waiters.size === 0 &&
        this.lastJpegViewerAt > 0 &&
        now - this.lastJpegViewerAt > 15_000
      ) {
        this.stopLazyJpegConsumers();
      }
      if (
        this.running &&
        this.waiters.size === 0 &&
        this.videoWaiters.size === 0 &&
        this.lastViewerPollAt > 0 &&
        now - this.lastViewerPollAt > 45_000
      ) {
        void this.stop();
      }
    }, 5_000);
    this.idleTimer.unref();
  }

  private enqueueLifecycle<T>(fn: () => Promise<T>): Promise<T> {
    const run = this.lifecycleQueue.then(fn, fn);
    this.lifecycleQueue = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  async ensureStarted(configOrQuality?: StreamConfig | QualityPreset): Promise<void> {
    this.touchViewer();
    const versionAtCall = this.configVersion;
    const requested =
      configOrQuality === undefined
        ? undefined
        : typeof configOrQuality === 'string'
          ? qualityStreamConfig(configOrQuality)
          : { ...configOrQuality };
    return this.enqueueLifecycle(async () => {
      if (
        requested &&
        this.configVersion === versionAtCall &&
        !streamConfigEqual(requested, this.config)
      ) {
        await this.applyConfigInternal(requested);
      }
      if (this.running) return;
      const gen = ++this.generation;
      await this.startInternal(gen);
    });
  }

  async setConfig(nextConfig: StreamConfig): Promise<void> {
    const normalized: StreamConfig = { ...nextConfig };
    this.configVersion += 1;
    this.pendingConfig = normalized;
    if (this.configCoalescePromise) {
      return this.configCoalescePromise;
    }
    const promise = this.enqueueLifecycle(async () => {
      try {
        while (this.pendingConfig !== null) {
          const target = this.pendingConfig;
          this.pendingConfig = null;
          await this.applyConfigInternal(target);
        }
      } finally {
        if (this.configCoalescePromise === promise) {
          this.configCoalescePromise = null;
        }
      }
    });
    this.configCoalescePromise = promise;
    return promise;
  }

  async setQuality(quality: QualityPreset): Promise<void> {
    return this.setConfig(qualityStreamConfig(quality));
  }

  private async applyConfigInternal(target: StreamConfig): Promise<void> {
    const prev = this.config;
    if (streamConfigEqual(prev, target)) {
      return;
    }
    this.config = target;

    if (!this.running) {
      return;
    }

    if (!needsScrcpyRestart(prev, target)) {
      if (this.mode === 'scrcpy' && this.scrcpy) {
        const restarted = this.scrcpy.setJpegQuality(
          target.jpegQ,
          this.gop.replayPackets(),
          { overflowed: this.gop.isOverflowed() },
        );
        if (restarted) {
          this.latest = null;
        }
      }
      return;
    }

    const hadJpeg = this.jpegActive || this.waiters.size > 0;
    this.latest = null;
    this.generation += 1;
    await this.stopInternal(false, { waitForForwardCleanup: false });
    this.jpegActive = hadJpeg;
    const gen = ++this.generation;
    await this.startInternal(gen);
  }

  private async startInternal(gen: number): Promise<void> {
    if (gen !== this.generation) return;
    this.ensureIdleCheck();
    this.error = null;
    const cfg = this.config;
    this.gop.resetSession(0, 0, cfg.codec === 'h265' ? CODEC_ID_HEVC : CODEC_ID_H264);
    const bins = this.resolveBinariesFn();
    const jarKey = computeJarKey(bins.scrcpyServer);
    const skipPush = Boolean(jarKey && this.jarCache?.get(this.serial) === jarKey);

    if (bins.adb && bins.scrcpyServer) {
      const session = this.createSessionFn(
        this.serial,
        {
          maxSize: cfg.maxSize,
          maxFps: cfg.maxFps,
          bitRate: cfg.bitRate,
          jpegQ: cfg.jpegQ,
          codec: cfg.codec,
          codecOptions: 'i-frame-interval=1',
          lazyFfmpeg: true,
          skipPush,
          onJarPushed: () => {
            if (jarKey) this.jarCache?.set(this.serial, jarKey);
          },
          onJarInvalidated: () => {
            this.jarCache?.delete(this.serial);
          },
        },
        {
          onSession: ({ width, height, codecId }) => {
            if (this.generation !== gen || this.scrcpy !== session) return;
            if (width > 0 && height > 0) {
              this.streamDimensions = { width, height };
              this.lastDimensions = { width, height };
            }
            this.gop.resetSession(width, height, codecId);
            this.wakeVideoWaiters();
            this.activateJpegBridge();
          },
          onVideoPacket: (pkt) => {
            if (this.generation !== gen || this.scrcpy !== session) return;
            if (!pkt.config) {
              this.packetTimestamps.push(Date.now());
            }
            if (pkt.width > 0 && pkt.height > 0) {
              this.streamDimensions = { width: pkt.width, height: pkt.height };
              this.lastDimensions = { width: pkt.width, height: pkt.height };
            }
            if (this.gop.pushPacket(pkt)) {
              this.wakeVideoWaiters();
            }
          },
          onFrame: ({ jpeg, width, height }) => {
            if (this.generation !== gen || this.scrcpy !== session) return;
            this.mode = 'scrcpy';
            this.running = true;
            this.error = null;
            this.publishFrame('image/jpeg', jpeg, width, height, false);
          },
          onError: (err) => {
            if (this.generation === gen) this.error = err.message;
          },
          onClose: () => {
            if (this.scrcpy === session) {
              this.scrcpy = null;
              this.running = false;
              this.mode = 'off';
              this.wakeWaiters();
              this.wakeVideoWaiters();
            }
          },
        },
        bins,
      );
      try {
        this.scrcpy = session;
        this.running = true;
        this.mode = 'scrcpy';
        await session.start();
        if (gen !== this.generation || this.scrcpy !== session) {
          await session.stop({ waitForForwardCleanup: false }).catch(() => undefined);
          return;
        }
        this.activateJpegBridge();

        // Seed an immediate initial frame via screencap if ffmpeg is active and hasn't emitted yet
        if (bins.ffmpeg) {
          const fallbackSeedTimer = setTimeout(() => {
            if (
              this.running &&
              this.jpegActive &&
              this.generation === gen &&
              this.scrcpy === session &&
              !this.latest
            ) {
              void this.captureSingleFallbackFrame(session, gen);
            }
          }, 900);
          fallbackSeedTimer.unref();
        }
        return;
      } catch (err) {
        if (this.scrcpy === session) {
          this.scrcpy = null;
        }
        await session.stop().catch(() => undefined);
        if (gen !== this.generation) return;
        this.error = err instanceof Error ? err.message : String(err);
      }
    }

    if (gen !== this.generation) return;
    // Fallback: periodic adb screencap polling
    this.startScreencapFallback(gen);
  }

  private async captureSingleFallbackFrame(session: ScrcpySession, gen: number): Promise<void> {
    try {
      const png = await this.screencapPngFn(this.serial);
      const w = png.length >= 24 ? png.readUInt32BE(16) : 1080;
      const h = png.length >= 24 ? png.readUInt32BE(20) : 2400;
      if (this.running && this.generation === gen && this.scrcpy === session && !this.latest) {
        this.publishFrame('image/png', png, w, h, false);
      }
    } catch {
      // ignore if scrcpy already delivered or device closed
    }
  }

  private startScreencapFallback(gen: number): void {
    if (this.fallbackTimer || gen !== this.generation) return;
    this.running = true;
    this.mode = 'screencap';
    this.wakeVideoWaiters();
    let inFlight = false;
    const tick = async () => {
      if (inFlight || !this.running || this.generation !== gen) return;
      inFlight = true;
      try {
        const png = await this.screencapPngFn(this.serial);
        if (!this.running || this.generation !== gen) return;
        const w = png.length >= 24 ? png.readUInt32BE(16) : 1080;
        const h = png.length >= 24 ? png.readUInt32BE(20) : 2400;
        this.error = null;
        this.publishFrame('image/png', png, w, h, false);
      } catch (err) {
        if (this.generation === gen) {
          this.error = err instanceof Error ? err.message : String(err);
        }
      } finally {
        inFlight = false;
      }
    };
    void tick();
    this.fallbackTimer = setInterval(() => void tick(), 450);
    this.fallbackTimer.unref();
  }

  private publishFrame(
    mime: 'image/jpeg' | 'image/png',
    bytes: Buffer,
    width: number,
    height: number,
    placeholder: boolean,
  ): void {
    const seq = this.allocSeq();
    if (this.mode !== 'scrcpy') {
      this.frameTimestamps.push(Date.now());
    }
    const isScrcpyPngFallback = this.mode === 'scrcpy' && mime === 'image/png';
    this.recordFrameDims(seq, width, height, !isScrcpyPngFallback || !this.streamDimensions);
    this.latest = {
      seq,
      mime,
      bytes,
      width,
      height,
      title: this.title,
      placeholder,
    };
    this.wakeWaiters();
  }

  async waitForFrame(afterSeq: number, waitMs: number, abortSignal?: AbortSignal): Promise<EncodedFrame | null> {
    this.touchViewer();
    if (this.latest && this.latest.seq > afterSeq) {
      return this.latest;
    }
    if (waitMs <= 0) return null;

    return new Promise((resolve) => {
      const done = (frame: EncodedFrame | null) => {
        clearTimeout(timer);
        this.waiters.delete(onWake);
        abortSignal?.removeEventListener('abort', onAbort);
        const now = Date.now();
        this.lastViewerPollAt = now;
        if (this.jpegActive) this.lastJpegViewerAt = now;
        resolve(frame);
      };
      const onWake = () => {
        if (!this.running) {
          done(null);
          return;
        }
        if (this.latest && this.latest.seq > afterSeq) done(this.latest);
      };
      const onAbort = () => done(null);
      const timer = setTimeout(() => done(null), waitMs);
      this.waiters.add(onWake);
      abortSignal?.addEventListener('abort', onAbort, { once: true });
    });
  }

  async waitForVideo(
    afterSeq: number,
    waitMs: number,
    abortSignal?: AbortSignal,
  ): Promise<Exclude<VideoQueryResult, { kind: 'wait' }> | null> {
    this.touchViewer();
    const check = (): Exclude<VideoQueryResult, { kind: 'wait' }> | null => {
      if (this.mode === 'screencap') {
        return { kind: 'jpeg-fallback', reason: 'screencap' };
      }
      const res = this.gop.query(afterSeq);
      return res.kind === 'wait' ? null : res;
    };

    const immediate = check();
    if (immediate) return immediate;
    if (waitMs <= 0) return null;

    return new Promise((resolve) => {
      const done = (res: Exclude<VideoQueryResult, { kind: 'wait' }> | null) => {
        clearTimeout(timer);
        this.videoWaiters.delete(onWake);
        abortSignal?.removeEventListener('abort', onAbort);
        this.lastViewerPollAt = Date.now();
        resolve(res);
      };
      const onWake = () => {
        if (!this.running) {
          done(null);
          return;
        }
        const next = check();
        if (next) done(next);
      };
      const onAbort = () => done(null);
      const timer = setTimeout(() => done(null), waitMs);
      this.videoWaiters.add(onWake);
      abortSignal?.addEventListener('abort', onAbort, { once: true });
    });
  }

  private async stopInternal(
    wakeFrameWaiters = true,
    options?: { readonly waitForForwardCleanup?: boolean },
  ): Promise<void> {
    this.running = false;
    this.mode = 'off';
    this.streamDimensions = null;
    this.jpegActive = false;
    this.frameTimestamps = [];
    this.packetTimestamps = [];
    if (this.fallbackTimer) {
      clearInterval(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    if (this.lazyScreencapTimer) {
      clearInterval(this.lazyScreencapTimer);
      this.lazyScreencapTimer = null;
    }
    if (this.idleTimer) {
      clearInterval(this.idleTimer);
      this.idleTimer = null;
    }
    if (wakeFrameWaiters) {
      this.wakeWaiters();
    }
    this.wakeVideoWaiters();
    const s = this.scrcpy;
    this.scrcpy = null;
    await s?.stop(options);
  }

  async stop(): Promise<void> {
    this.generation += 1;
    this.pendingConfig = null;
    this.running = false;
    this.mode = 'off';
    const earlyScrcpy = this.scrcpy;
    void earlyScrcpy?.stop().catch(() => undefined);
    return this.enqueueLifecycle(() => this.stopInternal(true));
  }
}

export interface StreamManagerOptions {
  readonly resolveBinaries?: () => BinaryPaths;
  readonly createSession?: DeviceStreamOptions['createSession'];
  readonly screencapPng?: typeof screencapPng;
}

export class StreamManager {
  private readonly streams = new Map<string, DeviceStream>();
  private readonly pushedJarKeys = new Map<string, string>();
  private readonly options: StreamManagerOptions;
  private nextSeq = 0;

  constructor(options: StreamManagerOptions = {}) {
    this.options = options;
  }

  allocSeq = (): number => {
    this.nextSeq += 1;
    return this.nextSeq;
  };

  get(serial: string): DeviceStream | null {
    return this.streams.get(serial) ?? null;
  }

  hasCachedJar(serial: string): boolean {
    return this.pushedJarKeys.has(serial);
  }

  getOrCreate(
    serial: string,
    configOrQuality: StreamConfig | QualityPreset,
    title: string,
  ): DeviceStream {
    let stream = this.streams.get(serial);
    if (!stream) {
      stream = new DeviceStream(serial, configOrQuality, title, this.allocSeq, {
        jarCache: {
          get: (s) => this.pushedJarKeys.get(s) ?? null,
          set: (s, key) => {
            this.pushedJarKeys.set(s, key);
          },
          delete: (s) => {
            this.pushedJarKeys.delete(s);
          },
        },
        resolveBinaries: this.options.resolveBinaries,
        createSession: this.options.createSession,
        screencapPng: this.options.screencapPng,
      });
      this.streams.set(serial, stream);
    } else {
      stream.setTitle(title);
    }
    return stream;
  }

  placeholderFrame(title: string): EncodedFrame {
    return {
      seq: this.allocSeq(),
      mime: 'image/png',
      bytes: DEFAULT_PLACEHOLDER,
      width: 360,
      height: 780,
      title,
      placeholder: true,
    };
  }

  async applyConfig(config: StreamConfig): Promise<void> {
    await Promise.all([...this.streams.values()].map((stream) => stream.setConfig(config)));
  }

  async applyQuality(quality: QualityPreset): Promise<void> {
    await this.applyConfig(qualityStreamConfig(quality));
  }

  async stopAllExcept(keepSerials: ReadonlySet<string>): Promise<void> {
    for (const [serial, stream] of this.streams) {
      if (!keepSerials.has(serial)) {
        this.streams.delete(serial);
        this.pushedJarKeys.delete(serial);
        await stream.stop();
      }
    }
  }

  async stop(serial: string): Promise<void> {
    this.pushedJarKeys.delete(serial);
    const stream = this.streams.get(serial);
    if (!stream) return;
    this.streams.delete(serial);
    await stream.stop();
  }

  async stopAll(): Promise<void> {
    const all = [...this.streams.values()];
    this.streams.clear();
    this.pushedJarKeys.clear();
    await Promise.all(all.map((s) => s.stop()));
  }
}
