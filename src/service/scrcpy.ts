import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import net from 'node:net';
import { execText, resolveBinaries, type BinaryPaths } from '../core/exec.ts';
import type { StreamCodec } from '../shared/types.ts';

export const SCRCPY_SERVER_VERSION = '5.0.1';

// Android MotionEvent / KeyEvent constants
export const AMOTION_ACTION_DOWN = 0;
export const AMOTION_ACTION_UP = 1;
export const AMOTION_ACTION_MOVE = 2;
export const AMOTION_BUTTON_PRIMARY = 1;

export const AKEY_ACTION_DOWN = 0;
export const AKEY_ACTION_UP = 1;

export const CONTROL_MSG_INJECT_KEYCODE = 0;
export const CONTROL_MSG_INJECT_TEXT = 1;
export const CONTROL_MSG_INJECT_TOUCH_EVENT = 2;
export const CONTROL_MSG_INJECT_SCROLL_EVENT = 3;
export const CONTROL_MSG_BACK_OR_SCREEN_ON = 4;
export const CONTROL_MSG_GET_CLIPBOARD = 8;
export const CONTROL_MSG_SET_CLIPBOARD = 9;
export const CONTROL_MSG_SET_DISPLAY_POWER = 10;
export const CONTROL_MSG_ROTATE_DEVICE = 11;

export function encodeTouchEvent(params: {
  action: 0 | 1 | 2;
  pointerId: bigint;
  x: number;
  y: number;
  screenWidth: number;
  screenHeight: number;
  pressure?: number;
  actionButton?: number;
  buttons?: number;
}): Buffer {
  const buf = Buffer.allocUnsafe(32);
  const w = Math.max(1, Math.min(0xffff, Math.round(params.screenWidth)));
  const h = Math.max(1, Math.min(0xffff, Math.round(params.screenHeight)));
  const x = Math.max(0, Math.min(w - 1, Math.round(params.x)));
  const y = Math.max(0, Math.min(h - 1, Math.round(params.y)));
  const pressure =
    params.pressure !== undefined
      ? Math.max(0, Math.min(0xffff, Math.round(params.pressure * 0xffff)))
      : params.action === AMOTION_ACTION_UP
        ? 0
        : 0xffff;

  buf.writeUInt8(CONTROL_MSG_INJECT_TOUCH_EVENT, 0);
  buf.writeUInt8(params.action, 1);
  buf.writeBigInt64BE(params.pointerId, 2);
  buf.writeInt32BE(x, 10);
  buf.writeInt32BE(y, 14);
  buf.writeUInt16BE(w, 18);
  buf.writeUInt16BE(h, 20);
  buf.writeUInt16BE(pressure, 22);
  buf.writeInt32BE(params.actionButton ?? (params.action === AMOTION_ACTION_MOVE ? 0 : AMOTION_BUTTON_PRIMARY), 24);
  buf.writeInt32BE(params.buttons ?? (params.action === AMOTION_ACTION_UP ? 0 : AMOTION_BUTTON_PRIMARY), 28);
  return buf;
}

export function encodeScrollEvent(params: {
  x: number;
  y: number;
  screenWidth: number;
  screenHeight: number;
  hScroll: number;
  vScroll: number;
  buttons?: number;
}): Buffer {
  const buf = Buffer.allocUnsafe(21);
  const w = Math.max(1, Math.min(0xffff, Math.round(params.screenWidth)));
  const h = Math.max(1, Math.min(0xffff, Math.round(params.screenHeight)));
  const x = Math.max(0, Math.min(w - 1, Math.round(params.x)));
  const y = Math.max(0, Math.min(h - 1, Math.round(params.y)));
  const toFixed16 = (v: number): number => {
    const clamped = Math.max(-1, Math.min(1, v));
    return Math.max(-0x8000, Math.min(0x7fff, Math.round(clamped * 0x7fff)));
  };

  buf.writeUInt8(CONTROL_MSG_INJECT_SCROLL_EVENT, 0);
  buf.writeInt32BE(x, 1);
  buf.writeInt32BE(y, 5);
  buf.writeUInt16BE(w, 9);
  buf.writeUInt16BE(h, 11);
  buf.writeInt16BE(toFixed16(params.hScroll), 13);
  buf.writeInt16BE(toFixed16(params.vScroll), 15);
  buf.writeInt32BE(params.buttons ?? 0, 17);
  return buf;
}

export function encodeKeycodeEvent(params: {
  action: 0 | 1;
  keycode: number;
  repeat?: number;
  metastate?: number;
}): Buffer {
  const buf = Buffer.allocUnsafe(14);
  buf.writeUInt8(CONTROL_MSG_INJECT_KEYCODE, 0);
  buf.writeUInt8(params.action, 1);
  buf.writeInt32BE(params.keycode, 2);
  buf.writeInt32BE(params.repeat ?? 0, 6);
  buf.writeInt32BE(params.metastate ?? 0, 10);
  return buf;
}

export function encodeTextEvent(text: string): Buffer {
  const utf8 = Buffer.from(text, 'utf8');
  const buf = Buffer.allocUnsafe(5 + utf8.length);
  buf.writeUInt8(CONTROL_MSG_INJECT_TEXT, 0);
  buf.writeUInt32BE(utf8.length, 1);
  utf8.copy(buf, 5);
  return buf;
}

export function encodeSetClipboard(text: string, paste: boolean, sequence: bigint): Buffer {
  const utf8 = Buffer.from(text, 'utf8');
  const buf = Buffer.allocUnsafe(14 + utf8.length);
  buf.writeUInt8(CONTROL_MSG_SET_CLIPBOARD, 0);
  buf.writeBigInt64BE(sequence, 1);
  buf.writeUInt8(paste ? 1 : 0, 9);
  buf.writeUInt32BE(utf8.length, 10);
  utf8.copy(buf, 14);
  return buf;
}

export function encodeGetClipboard(copyKey: 0 | 1 | 2 = 1): Buffer {
  return Buffer.from([CONTROL_MSG_GET_CLIPBOARD, copyKey]);
}

export function encodeRotateDevice(): Buffer {
  return Buffer.from([CONTROL_MSG_ROTATE_DEVICE]);
}

export function encodeBackOrScreenOn(action: 0 | 1): Buffer {
  return Buffer.from([CONTROL_MSG_BACK_OR_SCREEN_ON, action]);
}

export type ScrcpyVideoPacket =
  | { readonly kind: 'session'; readonly width: number; readonly height: number }
  | {
      readonly kind: 'frame';
      readonly config: boolean;
      readonly keyframe: boolean;
      readonly pts: bigint;
      readonly payload: Buffer;
    };

export class ScrcpyVideoParser {
  private buf: Buffer = Buffer.alloc(0);
  private stage: 'dummy' | 'deviceMeta' | 'codecMeta' | 'packets' = 'dummy';
  private deviceName = '';
  private codecId = 0;

  push(chunk: Buffer): ScrcpyVideoPacket[] {
    this.buf = this.buf.length === 0 ? chunk : Buffer.concat([this.buf, chunk]);
    const out: ScrcpyVideoPacket[] = [];

    while (true) {
      if (this.stage === 'dummy') {
        if (this.buf.length < 1) break;
        this.buf = this.buf.subarray(1);
        this.stage = 'deviceMeta';
      }
      if (this.stage === 'deviceMeta') {
        if (this.buf.length < 64) break;
        const rawName = this.buf.subarray(0, 64);
        const nul = rawName.indexOf(0);
        this.deviceName = rawName.subarray(0, nul === -1 ? 64 : nul).toString('utf8');
        this.buf = this.buf.subarray(64);
        this.stage = 'codecMeta';
      }
      if (this.stage === 'codecMeta') {
        if (this.buf.length < 4) break;
        this.codecId = this.buf.readUInt32BE(0);
        this.buf = this.buf.subarray(4);
        this.stage = 'packets';
      }
      if (this.stage === 'packets') {
        if (this.buf.length < 12) break;
        const hi = this.buf.readUInt32BE(0);
        const lo = this.buf.readUInt32BE(4);
        const size = this.buf.readInt32BE(8);

        if ((hi & 0x80000000) !== 0) {
          // 5.0.1 Session Meta packet: 12 bytes total, 0 payload bytes
          this.buf = this.buf.subarray(12);
          out.push({ kind: 'session', width: lo, height: size });
          continue;
        }

        if (size < 0 || size > 32 * 1024 * 1024) {
          throw new Error(`Invalid scrcpy frame size: ${size}`);
        }
        if (this.buf.length < 12 + size) break;

        const payload = Buffer.from(this.buf.subarray(12, 12 + size));
        this.buf = this.buf.subarray(12 + size);
        const config = (hi & 0x40000000) !== 0;
        const keyframe = (hi & 0x20000000) !== 0;
        const pts = (BigInt(hi & 0x1fffffff) << 32n) | BigInt(lo);
        out.push({ kind: 'frame', config, keyframe, pts, payload });
      }
    }

    return out;
  }

  info(): { deviceName: string; codecId: number } {
    return { deviceName: this.deviceName, codecId: this.codecId };
  }
}

const JPEG_SOI = Buffer.from([0xff, 0xd8]);
const JPEG_EOI = Buffer.from([0xff, 0xd9]);

export const CODEC_ID_H264 = 0x68323634;
export const CODEC_ID_HEVC = 0x68323635;
export const H264_AUD = Buffer.from([0x00, 0x00, 0x00, 0x01, 0x09, 0xf0]);
export const HEVC_AUD = Buffer.from([0x00, 0x00, 0x00, 0x01, 0x46, 0x01, 0x50]);
export const MAX_FFMPEG_STDIN_BYTES = 2 * 1024 * 1024;

export function codecAudFor(codecId: number): Buffer | null {
  if (codecId === CODEC_ID_H264) return H264_AUD;
  if (codecId === CODEC_ID_HEVC) return HEVC_AUD;
  return null;
}

/**
 * Parses an RFC 6381 `avc1.PPCCLL` codec string from an H.264 Annex-B buffer
 * (supporting both 3-byte `00 00 01` and 4-byte `00 00 00 01` start codes and
 * RBSP `00 00 03` emulation-prevention unescaping).
 */
export function parseAvcCodecFromAnnexB(buf: Buffer): string | null {
  const startPositions: Array<{ offset: number; scLen: number }> = [];
  for (let i = 0; i + 3 <= buf.length; i += 1) {
    if (buf[i] === 0 && buf[i + 1] === 0) {
      if (buf[i + 2] === 1) {
        startPositions.push({ offset: i, scLen: 3 });
        i += 2;
      } else if (i + 3 < buf.length && buf[i + 2] === 0 && buf[i + 3] === 1) {
        startPositions.push({ offset: i, scLen: 4 });
        i += 3;
      }
    }
  }
  for (let idx = 0; idx < startPositions.length; idx += 1) {
    const cur = startPositions[idx]!;
    const nalStart = cur.offset + cur.scLen;
    const nalEnd = idx + 1 < startPositions.length ? startPositions[idx + 1]!.offset : buf.length;
    if (nalStart >= nalEnd) continue;
    if ((buf[nalStart]! & 0x1f) !== 7) continue;

    // RBSP-unescape the first 3 bytes following the SPS NAL header byte
    const spsBytes: number[] = [];
    let zeros = 0;
    for (let j = nalStart + 1; j < nalEnd && spsBytes.length < 3; j += 1) {
      const b = buf[j]!;
      if (zeros >= 2 && b === 3) {
        zeros = 0;
        continue;
      }
      spsBytes.push(b);
      zeros = b === 0 ? zeros + 1 : 0;
    }
    if (spsBytes.length < 3) return null;
    const hex = (n: number) => n.toString(16).padStart(2, '0');
    return `avc1.${hex(spsBytes[0]!)}${hex(spsBytes[1]!)}${hex(spsBytes[2]!)}`;
  }
  return null;
}

export class JpegFrameSplitter {
  private buf: Buffer = Buffer.alloc(0);
  private searchFrom = 2;

  push(chunk: Buffer): Buffer[] {
    this.buf = this.buf.length === 0 ? chunk : Buffer.concat([this.buf, chunk]);
    const frames: Buffer[] = [];
    while (true) {
      if (this.searchFrom === 2) {
        const soi = this.buf.indexOf(JPEG_SOI);
        if (soi === -1) {
          if (this.buf.length > 1) this.buf = this.buf.subarray(this.buf.length - 1);
          break;
        }
        if (soi > 0) this.buf = this.buf.subarray(soi);
      }
      if (this.buf.length < 4) break;
      const eoi = this.buf.indexOf(JPEG_EOI, this.searchFrom);
      if (eoi === -1) {
        this.searchFrom = Math.max(2, this.buf.length - 1);
        break;
      }
      const frame = Buffer.from(this.buf.subarray(0, eoi + 2));
      this.buf = this.buf.subarray(eoi + 2);
      this.searchFrom = 2;
      frames.push(frame);
    }
    return frames;
  }
}

export interface StdinWritableLike {
  readonly writableLength: number;
  write(chunk: Buffer): boolean;
}

export class FfmpegPacketFeeder {
  private needKeyframe = true;
  private sentConfigForDecoder = false;
  private configHeader: Buffer | null = null;

  resetForDecoder(
    configHeader: Buffer | null,
    waitForKeyframe = true,
    alreadySentConfig = false,
  ): void {
    this.needKeyframe = waitForKeyframe;
    this.sentConfigForDecoder = alreadySentConfig;
    this.configHeader = configHeader;
  }

  requireKeyframe(): void {
    this.needKeyframe = true;
  }

  setConfigHeader(payload: Buffer): void {
    this.configHeader = payload;
  }

  feed(
    stdin: StdinWritableLike,
    pkt: Extract<ScrcpyVideoPacket, { kind: 'frame' }>,
    codecId: number,
  ): boolean {
    if (pkt.config) {
      this.configHeader = pkt.payload;
      this.sentConfigForDecoder = true;
      stdin.write(pkt.payload);
      return true;
    }

    if (stdin.writableLength > MAX_FFMPEG_STDIN_BYTES) {
      this.needKeyframe = true;
      this.sentConfigForDecoder = false;
      return false;
    }

    if (this.needKeyframe) {
      if (!pkt.keyframe) return false;
      this.needKeyframe = false;
    }
    if (!this.sentConfigForDecoder && this.configHeader) {
      stdin.write(this.configHeader);
      this.sentConfigForDecoder = true;
    }

    stdin.write(pkt.payload);
    const aud = codecAudFor(codecId);
    if (aud) {
      stdin.write(aud);
    }
    return true;
  }
}

async function allocateFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      srv.close((err) => {
        if (err) reject(err);
        else resolve(port);
      });
    });
  });
}

const SOCKET_RETRY_DELAYS_MS = [15, 25, 40, 60, 80] as const;

async function connectVideoSocketWithDummyRetry(
  port: number,
  timeoutMs: number,
  shouldAbort?: () => boolean,
): Promise<{ sock: net.Socket; initialChunk: Buffer }> {
  const deadline = Date.now() + timeoutMs;
  let lastErr: Error | null = null;
  let attempt = 0;
  while (Date.now() < deadline && !shouldAbort?.()) {
    try {
      const remaining = Math.max(1, deadline - Date.now());
      const result = await new Promise<{ sock: net.Socket; initialChunk: Buffer }>(
        (resolve, reject) => {
          const s = net.createConnection({ host: '127.0.0.1', port });
          let settled = false;
          const cleanup = () => {
            clearTimeout(attemptTimer);
            if (abortCheckTimer) clearInterval(abortCheckTimer);
            s.off('error', finishErr);
            s.off('close', onClose);
            s.off('data', onData);
          };
          const finishErr = (err: Error) => {
            if (settled) return;
            settled = true;
            cleanup();
            s.destroy();
            reject(err);
          };
          const onClose = () => {
            finishErr(new Error('adb forward closed before scrcpy-server dummy byte'));
          };
          const onData = (chunk: Buffer) => {
            if (settled) return;
            settled = true;
            cleanup();
            s.setNoDelay(true);
            resolve({ sock: s, initialChunk: chunk });
          };
          const attemptTimer = setTimeout(() => {
            finishErr(new Error(`Timed out waiting for scrcpy video socket on port ${port}`));
          }, remaining);
          const abortCheckTimer = shouldAbort
            ? setInterval(() => {
                if (shouldAbort()) {
                  finishErr(new Error(`Aborted waiting for scrcpy video socket on port ${port}`));
                }
              }, 25)
            : null;
          abortCheckTimer?.unref();
          s.once('error', finishErr);
          s.once('close', onClose);
          s.once('data', onData);
        },
      );
      return result;
    } catch (err) {
      lastErr = err instanceof Error ? err : new Error(String(err));
      if (shouldAbort?.()) break;
      const delay = SOCKET_RETRY_DELAYS_MS[Math.min(attempt, SOCKET_RETRY_DELAYS_MS.length - 1)]!;
      attempt += 1;
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastErr ?? new Error(`Timed out waiting for scrcpy video socket on port ${port}`);
}

async function connectSocketWithRetry(
  port: number,
  timeoutMs: number,
  shouldAbort?: () => boolean,
): Promise<net.Socket> {
  const deadline = Date.now() + timeoutMs;
  let lastErr: Error | null = null;
  let attempt = 0;
  while (Date.now() < deadline && !shouldAbort?.()) {
    try {
      const remaining = Math.max(1, deadline - Date.now());
      const sock = await new Promise<net.Socket>((resolve, reject) => {
        const s = net.createConnection({ host: '127.0.0.1', port });
        let settled = false;
        const cleanup = () => {
          clearTimeout(attemptTimer);
          if (abortCheckTimer) clearInterval(abortCheckTimer);
          s.off('error', onErr);
          s.off('close', onClose);
          s.off('connect', onConnect);
        };
        const onErr = (err: Error) => {
          if (settled) return;
          settled = true;
          cleanup();
          s.destroy();
          reject(err);
        };
        const onClose = () => {
          onErr(new Error(`adb forward closed while connecting to port ${port}`));
        };
        const onConnect = () => {
          if (settled) return;
          settled = true;
          cleanup();
          s.setNoDelay(true);
          resolve(s);
        };
        const attemptTimer = setTimeout(() => {
          onErr(new Error(`Timed out connecting to scrcpy forward port ${port}`));
        }, remaining);
        const abortCheckTimer = shouldAbort
          ? setInterval(() => {
              if (shouldAbort()) {
                onErr(new Error(`Aborted connecting to scrcpy forward port ${port}`));
              }
            }, 25)
          : null;
        abortCheckTimer?.unref();
        s.once('error', onErr);
        s.once('close', onClose);
        s.once('connect', onConnect);
      });
      return sock;
    } catch (err) {
      lastErr = err instanceof Error ? err : new Error(String(err));
      if (shouldAbort?.()) break;
      const delay = SOCKET_RETRY_DELAYS_MS[Math.min(attempt, SOCKET_RETRY_DELAYS_MS.length - 1)]!;
      attempt += 1;
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastErr ?? new Error(`Timed out connecting to scrcpy forward port ${port}`);
}

export interface ScrcpyClientCallbacks {
  readonly onFrame: (frame: { jpeg: Buffer; width: number; height: number }) => void;
  readonly onSession?: (info: { width: number; height: number; codecId: number }) => void;
  readonly onVideoPacket?: (pkt: {
    config: boolean;
    keyframe: boolean;
    pts: bigint;
    payload: Buffer;
    codecId: number;
    width: number;
    height: number;
  }) => void;
  readonly onClipboard?: (text: string) => void;
  readonly onError?: (err: Error) => void;
  readonly onClose?: () => void;
}

export type SpawnPipesFn = (
  command: string,
  args: readonly string[],
  options: { readonly stdio: ['pipe', 'pipe', 'pipe'] },
) => ChildProcessWithoutNullStreams;

export interface ScrcpySessionDeps {
  readonly execText?: typeof execText;
  readonly spawn?: SpawnPipesFn;
}

export interface ScrcpySessionOptions {
  readonly maxSize: number;
  readonly maxFps?: number;
  readonly bitRate?: number;
  readonly jpegQ?: number;
  readonly codec?: StreamCodec;
  readonly codecOptions?: string;
  readonly lazyFfmpeg?: boolean;
  readonly skipPush?: boolean;
  readonly onJarPushed?: () => void;
  readonly onJarInvalidated?: () => void;
  readonly deps?: ScrcpySessionDeps;
}

export class ScrcpySession {
  readonly serial: string;
  readonly maxSize: number;
  readonly maxFps: number;
  readonly bitRate: number;
  private jpegQ: number;
  readonly codec: StreamCodec;
  readonly codecOptions?: string;
  readonly lazyFfmpeg: boolean;
  readonly skipPush: boolean;
  private readonly onJarPushed?: () => void;
  private readonly onJarInvalidated?: () => void;
  private readonly execTextFn: typeof execText;
  private readonly spawnFn: SpawnPipesFn;
  private readonly bins: BinaryPaths;
  private readonly callbacks: ScrcpyClientCallbacks;
  private serverProc: ChildProcessWithoutNullStreams | null = null;
  private ffmpegProc: ChildProcessWithoutNullStreams | null = null;
  private videoSock: net.Socket | null = null;
  private controlSock: net.Socket | null = null;
  private localPort = 0;
  private closed = false;
  private streamWidth = 0;
  private streamHeight = 0;
  private controlReadBuf: Buffer = Buffer.alloc(0);
  private clipboardWaiters: Array<(text: string) => void> = [];
  private latestClipboard: string | null = null;
  private configHeader: Buffer | null = null;
  private codecId = CODEC_ID_H264;
  private readonly packetFeeder = new FfmpegPacketFeeder();
  private stopPromise: Promise<void> | null = null;
  private forwardCleanupPromise: Promise<void> | null = null;

  constructor(
    serial: string,
    maxSizeOrOpts: number | ScrcpySessionOptions,
    callbacks: ScrcpyClientCallbacks,
    bins: BinaryPaths = resolveBinaries(),
  ) {
    this.serial = serial;
    const opts = typeof maxSizeOrOpts === 'number' ? { maxSize: maxSizeOrOpts } : maxSizeOrOpts;
    this.maxSize = opts.maxSize;
    this.maxFps = opts.maxFps ?? 30;
    this.bitRate = opts.bitRate ?? 4_000_000;
    this.jpegQ = opts.jpegQ ?? 5;
    this.codec = opts.codec ?? 'h264';
    this.codecOptions = opts.codecOptions;
    this.lazyFfmpeg = opts.lazyFfmpeg ?? false;
    this.skipPush = opts.skipPush ?? false;
    this.onJarPushed = opts.onJarPushed;
    this.onJarInvalidated = opts.onJarInvalidated;
    this.execTextFn = opts.deps?.execText ?? execText;
    this.spawnFn = opts.deps?.spawn ?? spawn;
    this.callbacks = callbacks;
    this.bins = bins;
  }

  dimensions(): { width: number; height: number } {
    return { width: this.streamWidth, height: this.streamHeight };
  }

  currentCodecId(): number {
    return this.codecId;
  }

  getJpegQ(): number {
    return this.jpegQ;
  }

  private async pushServerJar(): Promise<void> {
    if (!this.bins.adb || !this.bins.scrcpyServer) {
      throw new Error('adb and scrcpy-server are required for scrcpy streaming.');
    }
    const pushRes = await this.execTextFn(
      this.bins.adb,
      ['-s', this.serial, 'push', this.bins.scrcpyServer, '/data/local/tmp/scrcpy-server.jar'],
      { timeoutMs: 15_000 },
    );
    if (pushRes.code !== 0) {
      throw new Error(pushRes.stderr.trim() || 'Failed to push scrcpy-server.jar');
    }
    if (!this.closed) {
      this.onJarPushed?.();
    }
  }

  private async launchAndConnect(): Promise<void> {
    if (!this.bins.adb) {
      throw new Error('adb is required for scrcpy streaming.');
    }
    const scid = Math.floor(Math.random() * 0x7fffffff);
    const scidHex = scid.toString(16).padStart(8, '0');
    const port = await allocateFreePort();
    if (this.closed) return;

    const fwdRes = await this.execTextFn(
      this.bins.adb,
      ['-s', this.serial, 'forward', `tcp:${port}`, `localabstract:scrcpy_${scidHex}`],
      { timeoutMs: 5000 },
    );
    if (fwdRes.code !== 0) {
      throw new Error(fwdRes.stderr.trim() || 'adb forward failed');
    }
    this.localPort = port;
    if (this.closed) {
      await this.execTextFn(this.bins.adb, ['-s', this.serial, 'forward', '--remove', `tcp:${port}`], {
        timeoutMs: 2000,
      }).catch(() => undefined);
      this.localPort = 0;
      return;
    }

    const serverArgs = [
      '-s',
      this.serial,
      'shell',
      `CLASSPATH=/data/local/tmp/scrcpy-server.jar`,
      'app_process',
      '/',
      'com.genymobile.scrcpy.Server',
      SCRCPY_SERVER_VERSION,
      `scid=${scidHex}`,
      'tunnel_forward=true',
      'video=true',
      'audio=false',
      'control=true',
      `video_codec=${this.codec}`,
      `max_size=${this.maxSize}`,
      `max_fps=${this.maxFps}`,
      `video_bit_rate=${this.bitRate}`,
      ...(this.codecOptions ? [`video_codec_options=${this.codecOptions}`] : []),
      'send_dummy_byte=true',
      'send_device_meta=true',
      'send_stream_meta=true',
      'send_frame_meta=true',
      'stay_awake=false',
      'power_on=false',
      'cleanup=false',
    ];

    const proc = this.spawnFn(this.bins.adb, serverArgs, { stdio: ['pipe', 'pipe', 'pipe'] });
    this.serverProc = proc;
    let outputTail = '';
    let connected = false;
    let exitedEarly = false;
    let exitCodeEarly: number | null = null;
    let spawnError: Error | null = null;

    const appendOutput = (d: Buffer) => {
      outputTail = (outputTail + d.toString('utf8')).slice(-1000);
    };
    proc.stdout.on('data', appendOutput);
    proc.stderr.on('data', appendOutput);
    const onProcError = (err: Error) => {
      if (!connected) {
        spawnError = err;
        exitedEarly = true;
        return;
      }
      if (!this.closed && this.serverProc === proc) {
        this.callbacks.onError?.(err);
        void this.stop();
      }
    };
    const onProcExit = (code: number | null) => {
      if (!connected) {
        exitCodeEarly = code;
        exitedEarly = true;
        return;
      }
      if (!this.closed && this.serverProc === proc) {
        this.callbacks.onError?.(
          new Error(outputTail.trim() || `scrcpy-server exited (${code ?? 'signal'})`),
        );
        void this.stop();
      }
    };
    proc.on('error', onProcError);
    proc.on('exit', onProcExit);

    let videoSock: net.Socket | null = null;
    let controlSock: net.Socket | null = null;
    try {
      const videoRes = await connectVideoSocketWithDummyRetry(
        port,
        6000,
        () => this.closed || exitedEarly,
      );
      videoSock = videoRes.sock;
      if (this.closed) {
        videoSock.destroy();
        return;
      }
      if (exitedEarly) {
        throw (
          spawnError ??
          new Error(outputTail.trim() || `scrcpy-server exited (${exitCodeEarly ?? 'signal'})`)
        );
      }

      controlSock = await connectSocketWithRetry(port, 3000, () => this.closed || exitedEarly);
      if (this.closed) {
        videoSock.destroy();
        controlSock.destroy();
        return;
      }
      if (exitedEarly) {
        throw (
          spawnError ??
          new Error(outputTail.trim() || `scrcpy-server exited (${exitCodeEarly ?? 'signal'})`)
        );
      }

      connected = true;
      this.videoSock = videoSock;
      this.controlSock = controlSock;
      this.wireControlReader(controlSock);
      this.wireVideoReader(videoSock, videoRes.initialChunk);
    } catch (err) {
      proc.off('error', onProcError);
      proc.off('exit', onProcExit);
      if (proc.exitCode === null && proc.signalCode === null) {
        try {
          proc.kill('SIGKILL');
        } catch {
          // ignore already-exited server process
        }
      }
      if (this.serverProc === proc) {
        this.serverProc = null;
      }
      if (videoSock && !videoSock.destroyed) videoSock.destroy();
      if (controlSock && !controlSock.destroyed) controlSock.destroy();
      if (this.localPort === port && this.bins.adb) {
        this.localPort = 0;
        void this.execTextFn(
          this.bins.adb,
          ['-s', this.serial, 'forward', '--remove', `tcp:${port}`],
          { timeoutMs: 2000 },
        ).catch(() => undefined);
      }
      if (exitedEarly) {
        throw (
          spawnError ??
          new Error(outputTail.trim() || `scrcpy-server exited (${exitCodeEarly ?? 'signal'})`)
        );
      }
      throw err;
    }
  }

  async start(): Promise<void> {
    if (!this.bins.adb || !this.bins.scrcpyServer) {
      throw new Error('adb and scrcpy-server are required for scrcpy streaming.');
    }
    if (!this.lazyFfmpeg && !this.bins.ffmpeg) {
      throw new Error('ffmpeg is required for non-lazy scrcpy JPEG decoding.');
    }

    if (!this.skipPush) {
      await this.pushServerJar();
      if (this.closed) return;
      await this.launchAndConnect();
      return;
    }

    try {
      await this.launchAndConnect();
    } catch {
      if (this.closed) return;
      this.onJarInvalidated?.();
      await this.pushServerJar();
      if (this.closed) return;
      await this.launchAndConnect();
    }
  }

  private startDecoderWithReplay(
    replayPackets?: readonly { readonly raw: Buffer; readonly keyframe: boolean }[],
    options?: { readonly overflowed?: boolean },
  ): boolean {
    const hasReplay = Boolean(replayPackets && replayPackets.length > 0);
    const proc = this.restartDecoder(this.streamWidth, this.streamHeight, {
      waitForKeyframe: !hasReplay,
      alreadySentConfig: hasReplay,
    });
    if (!proc) return false;
    if (hasReplay && replayPackets) {
      for (const rp of replayPackets) {
        this.packetFeeder.feed(
          proc.stdin,
          { kind: 'frame', config: false, keyframe: rp.keyframe, pts: 0n, payload: rp.raw },
          this.codecId,
        );
      }
      if (options?.overflowed) {
        this.packetFeeder.requireKeyframe();
      }
    }
    return true;
  }

  ensureDecoder(
    replayPackets?: readonly { readonly raw: Buffer; readonly keyframe: boolean }[],
    options?: { readonly overflowed?: boolean },
  ): boolean {
    if (this.closed || !this.bins.ffmpeg || this.streamWidth <= 0 || this.streamHeight <= 0) {
      return false;
    }
    if (this.ffmpegProc) return true;
    return this.startDecoderWithReplay(replayPackets, options);
  }

  setJpegQuality(
    jpegQ: number,
    replayPackets?: readonly { readonly raw: Buffer; readonly keyframe: boolean }[],
    options?: { readonly overflowed?: boolean },
  ): boolean {
    this.jpegQ = jpegQ;
    if (
      this.closed ||
      !this.bins.ffmpeg ||
      this.streamWidth <= 0 ||
      this.streamHeight <= 0 ||
      this.ffmpegProc === null
    ) {
      return false;
    }
    return this.startDecoderWithReplay(replayPackets, options);
  }

  stopDecoder(): void {
    const proc = this.ffmpegProc;
    this.ffmpegProc = null;
    if (proc) {
      try {
        proc.stdin.end();
        proc.kill('SIGKILL');
      } catch {
        // ignore
      }
    }
  }

  private restartDecoder(
    width: number,
    height: number,
    feederOpts?: { readonly waitForKeyframe?: boolean; readonly alreadySentConfig?: boolean },
  ): ChildProcessWithoutNullStreams | null {
    this.stopDecoder();
    if (this.closed || !this.bins.ffmpeg) return null;

    const decW = width;
    const decH = height;
    const inputFormat = this.codecId === CODEC_ID_HEVC || this.codec === 'h265' ? 'hevc' : 'h264';
    const proc = this.spawnFn(
      this.bins.ffmpeg,
      [
        '-v',
        'error',
        '-flags',
        'low_delay',
        '-probesize',
        '4096',
        '-analyzeduration',
        '100000',
        '-threads',
        '1',
        '-f',
        inputFormat,
        '-i',
        'pipe:0',
        '-threads',
        '1',
        '-thread_type',
        'slice',
        // Expand limited TV-range BT.709/BT.601 decoder frames into full-range BT.601 JFIF for browser MJPEG display
        '-vf',
        'scale=in_range=auto:out_range=full:in_color_matrix=auto:out_color_matrix=bt601,format=yuvj420p',
        '-f',
        'image2pipe',
        '-vcodec',
        'mjpeg',
        '-q:v',
        String(this.jpegQ),
        '-flush_packets',
        '1',
        'pipe:1',
      ],
      { stdio: ['pipe', 'pipe', 'pipe'] },
    );
    this.ffmpegProc = proc;
    this.packetFeeder.resetForDecoder(
      this.configHeader,
      feederOpts?.waitForKeyframe ?? true,
      feederOpts?.alreadySentConfig ?? false,
    );

    const splitter = new JpegFrameSplitter();
    let stderrTail = '';
    proc.stderr.on('data', (d: Buffer) => {
      stderrTail = (stderrTail + d.toString('utf8')).slice(-1000);
    });
    proc.stdout.on('data', (chunk: Buffer) => {
      if (this.closed || this.ffmpegProc !== proc) return;
      for (const jpeg of splitter.push(chunk)) {
        if (this.closed || this.ffmpegProc !== proc) return;
        this.callbacks.onFrame({
          jpeg,
          width: decW,
          height: decH,
        });
      }
    });
    proc.stdin.on('error', () => {
      // ignore EPIPE on restart/stop
    });
    proc.on('error', (err) => {
      if (this.ffmpegProc === proc) {
        this.ffmpegProc = null;
        if (!this.closed) this.callbacks.onError?.(err);
      }
    });
    proc.on('exit', (code, signal) => {
      if (this.ffmpegProc !== proc) return;
      this.ffmpegProc = null;
      if (!this.closed && code !== 0) {
        this.callbacks.onError?.(
          new Error(stderrTail.trim() || `ffmpeg exited (${code ?? signal ?? 'unknown'})`),
        );
      }
    });
    return proc;
  }

  private wireVideoReader(sock: net.Socket, initialChunk?: Buffer): void {
    const parser = new ScrcpyVideoParser();
    const handleChunk = (chunk: Buffer) => {
      if (this.closed) return;
      try {
        const packets = parser.push(chunk);
        const parsedCodecId = parser.info().codecId;
        if (parsedCodecId) {
          this.codecId = parsedCodecId;
        }
        for (const pkt of packets) {
          if (pkt.kind === 'session') {
            const changed = pkt.width !== this.streamWidth || pkt.height !== this.streamHeight;
            const hadDecoder = this.ffmpegProc !== null;
            this.streamWidth = pkt.width;
            this.streamHeight = pkt.height;
            if (changed) {
              this.configHeader = null;
            }
            if ((hadDecoder && changed) || (!this.lazyFfmpeg && (!hadDecoder || changed))) {
              this.restartDecoder(pkt.width, pkt.height);
            }
            this.callbacks.onSession?.({
              width: pkt.width,
              height: pkt.height,
              codecId: this.codecId,
            });
          } else {
            if (pkt.config) {
              this.configHeader = pkt.payload;
              this.packetFeeder.setConfigHeader(pkt.payload);
            }
            this.callbacks.onVideoPacket?.({
              config: pkt.config,
              keyframe: pkt.keyframe,
              pts: pkt.pts,
              payload: pkt.payload,
              codecId: this.codecId,
              width: this.streamWidth,
              height: this.streamHeight,
            });
            let dec = this.ffmpegProc;
            if (!dec && !this.lazyFfmpeg && this.streamWidth > 0 && this.streamHeight > 0) {
              dec = this.restartDecoder(this.streamWidth, this.streamHeight);
            }
            if (dec) {
              this.packetFeeder.feed(dec.stdin, pkt, this.codecId);
            }
          }
        }
      } catch (err) {
        this.callbacks.onError?.(err instanceof Error ? err : new Error(String(err)));
        void this.stop();
      }
    };
    if (initialChunk && initialChunk.length > 0) {
      handleChunk(initialChunk);
    }
    sock.on('data', handleChunk);
    sock.on('error', (err) => {
      if (!this.closed) this.callbacks.onError?.(err);
    });
    sock.on('close', () => {
      if (!this.closed) void this.stop();
    });
  }

  private wireControlReader(sock: net.Socket): void {
    sock.on('data', (chunk: Buffer) => {
      this.controlReadBuf =
        this.controlReadBuf.length === 0 ? chunk : Buffer.concat([this.controlReadBuf, chunk]);
      while (this.controlReadBuf.length >= 1) {
        const type = this.controlReadBuf.readUInt8(0);
        if (type === 0) {
          // TYPE_CLIPBOARD: u8 type + u32 len + utf8
          if (this.controlReadBuf.length < 5) break;
          const len = this.controlReadBuf.readUInt32BE(1);
          if (this.controlReadBuf.length < 5 + len) break;
          const text = this.controlReadBuf.subarray(5, 5 + len).toString('utf8');
          this.controlReadBuf = this.controlReadBuf.subarray(5 + len);
          this.latestClipboard = text;
          this.callbacks.onClipboard?.(text);
          while (this.clipboardWaiters.length > 0) {
            const w = this.clipboardWaiters.shift();
            w?.(text);
          }
        } else if (type === 1) {
          // TYPE_ACK_CLIPBOARD: u8 type + i64 sequence
          if (this.controlReadBuf.length < 9) break;
          this.controlReadBuf = this.controlReadBuf.subarray(9);
        } else if (type === 2) {
          // TYPE_UHID_OUTPUT: u8 type + u16 id + u16 size + bytes
          if (this.controlReadBuf.length < 5) break;
          const size = this.controlReadBuf.readUInt16BE(3);
          if (this.controlReadBuf.length < 5 + size) break;
          this.controlReadBuf = this.controlReadBuf.subarray(5 + size);
        } else {
          // Unknown message type: discard buffer to avoid loop
          this.controlReadBuf = Buffer.alloc(0);
          break;
        }
      }
    });
    sock.on('error', () => {
      // handled by video close
    });
  }

  sendControl(buf: Buffer): boolean {
    if (this.closed || !this.controlSock || this.controlSock.destroyed) return false;
    try {
      this.controlSock.write(buf);
      return true;
    } catch {
      return false;
    }
  }

  async fetchClipboard(timeoutMs = 800): Promise<string | null> {
    if (this.closed || !this.controlSock || this.controlSock.destroyed) return this.latestClipboard;
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        const idx = this.clipboardWaiters.indexOf(onClip);
        if (idx !== -1) this.clipboardWaiters.splice(idx, 1);
        resolve(this.latestClipboard);
      }, timeoutMs);
      const onClip = (text: string) => {
        clearTimeout(timer);
        resolve(text);
      };
      this.clipboardWaiters.push(onClip);
      this.sendControl(encodeGetClipboard(1));
    });
  }

  stop(options?: { readonly waitForForwardCleanup?: boolean }): Promise<void> {
    if (!this.stopPromise) {
      this.closed = true;
      this.stopPromise = this.stopInternal(options);
    }
    if (options?.waitForForwardCleanup !== false) {
      return this.stopPromise.then(() => this.forwardCleanupPromise ?? undefined);
    }
    return this.stopPromise;
  }

  private async stopInternal(options?: { readonly waitForForwardCleanup?: boolean }): Promise<void> {
    try {
      this.videoSock?.destroy();
    } catch {
      // ignore
    }
    try {
      this.controlSock?.destroy();
    } catch {
      // ignore
    }
    this.stopDecoder();

    const proc = this.serverProc;
    if (proc && proc.exitCode === null && proc.signalCode === null) {
      await new Promise<void>((resolve) => {
        const timer = setTimeout(() => {
          try {
            proc.kill('SIGKILL');
          } catch {
            // ignore
          }
          resolve();
        }, 400);
        proc.once('exit', () => {
          clearTimeout(timer);
          resolve();
        });
      });
    }

    if (this.localPort > 0 && this.bins.adb) {
      const cleanup = this.execTextFn(
        this.bins.adb,
        ['-s', this.serial, 'forward', '--remove', `tcp:${this.localPort}`],
        { timeoutMs: 2000 },
      ).then(
        () => undefined,
        () => undefined,
      );
      this.forwardCleanupPromise = cleanup;
      if (options?.waitForForwardCleanup !== false) {
        await cleanup;
      }
    }

    this.callbacks.onClose?.();
  }
}
