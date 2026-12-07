import { describe, expect, test } from 'bun:test';
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import { EventEmitter } from 'node:events';
import net from 'node:net';
import { PassThrough } from 'node:stream';
import {
  AMOTION_ACTION_DOWN,
  AMOTION_ACTION_UP,
  CODEC_ID_H264,
  CODEC_ID_HEVC,
  encodeGetClipboard,
  encodeKeycodeEvent,
  encodeRotateDevice,
  encodeScrollEvent,
  encodeSetClipboard,
  encodeTextEvent,
  encodeTouchEvent,
  FfmpegPacketFeeder,
  H264_AUD,
  HEVC_AUD,
  JpegFrameSplitter,
  MAX_FFMPEG_STDIN_BYTES,
  parseAvcCodecFromAnnexB,
  ScrcpySession,
  ScrcpyVideoParser,
} from '../src/service/scrcpy.ts';

describe('scrcpy 5.0.1 binary protocol encoders', () => {
  test('encodes 32-byte touch event in big-endian', () => {
    const down = encodeTouchEvent({
      action: AMOTION_ACTION_DOWN,
      pointerId: 1n,
      x: 540,
      y: 1200,
      screenWidth: 1080,
      screenHeight: 2400,
    });
    expect(down.length).toBe(32);
    expect(down.readUInt8(0)).toBe(2);
    expect(down.readUInt8(1)).toBe(0);
    expect(down.readBigInt64BE(2)).toBe(1n);
    expect(down.readInt32BE(10)).toBe(540);
    expect(down.readInt32BE(14)).toBe(1200);
    expect(down.readUInt16BE(18)).toBe(1080);
    expect(down.readUInt16BE(20)).toBe(2400);
    expect(down.readUInt16BE(22)).toBe(0xffff);
    expect(down.readInt32BE(24)).toBe(1);
    expect(down.readInt32BE(28)).toBe(1);

    const up = encodeTouchEvent({
      action: AMOTION_ACTION_UP,
      pointerId: 1n,
      x: 540,
      y: 1200,
      screenWidth: 1080,
      screenHeight: 2400,
    });
    expect(up.readUInt8(1)).toBe(1);
    expect(up.readUInt16BE(22)).toBe(0);
    expect(up.readInt32BE(28)).toBe(0);
  });

  test('encodes 21-byte scroll event and clamps normalized scroll', () => {
    const buf = encodeScrollEvent({
      x: 100,
      y: 200,
      screenWidth: 1080,
      screenHeight: 2400,
      hScroll: 2.5,
      vScroll: -0.5,
    });
    expect(buf.length).toBe(21);
    expect(buf.readUInt8(0)).toBe(3);
    expect(buf.readInt16BE(13)).toBe(0x7fff);
    expect(buf.readInt16BE(15)).toBe(Math.round(-0.5 * 0x7fff));
  });

  test('encodes keycode, text, clipboard, and rotate messages', () => {
    const key = encodeKeycodeEvent({ action: 0, keycode: 4, metastate: 1 });
    expect(key.length).toBe(14);
    expect(key.readInt32BE(2)).toBe(4);
    expect(key.readInt32BE(10)).toBe(1);

    const text = encodeTextEvent('hello');
    expect(text.length).toBe(10);
    expect(text.readUInt32BE(1)).toBe(5);
    expect(text.subarray(5).toString('utf8')).toBe('hello');

    const clip = encodeSetClipboard('hi', true, 42n);
    expect(clip.length).toBe(16);
    expect(clip.readBigInt64BE(1)).toBe(42n);
    expect(clip.readUInt8(9)).toBe(1);
    expect(clip.readUInt32BE(10)).toBe(2);

    expect(encodeGetClipboard(1)).toEqual(Buffer.from([8, 1]));
    expect(encodeRotateDevice()).toEqual(Buffer.from([11]));
  });
});

describe('ScrcpyVideoParser 5.0.1 handshake + session meta + frames', () => {
  test('parses split chunks across dummy byte, 64B name, 4B codec, session meta, and frame', () => {
    const parser = new ScrcpyVideoParser();

    const dummy = Buffer.from([0x00]);
    const name = Buffer.alloc(64);
    Buffer.from('Pixel_8_API_35').copy(name);
    const codec = Buffer.from('h264', 'ascii');

    const sessionMeta = Buffer.alloc(12);
    sessionMeta.writeUInt32BE(0x80000000, 0);
    sessionMeta.writeInt32BE(540, 4);
    sessionMeta.writeInt32BE(1200, 8);

    const payload = Buffer.from([0x00, 0x00, 0x00, 0x01, 0x67, 0x42]);
    const frameMeta = Buffer.alloc(12);
    frameMeta.writeUInt32BE(0x40000000, 0); // PACKET_FLAG_CONFIG
    frameMeta.writeUInt32BE(0, 4);
    frameMeta.writeInt32BE(payload.length, 8);

    const stream = Buffer.concat([dummy, name, codec, sessionMeta, frameMeta, payload]);
    // Feed in awkward small slices
    const packets = [
      ...parser.push(stream.subarray(0, 10)),
      ...parser.push(stream.subarray(10, 75)),
      ...parser.push(stream.subarray(75)),
    ];

    expect(parser.info().deviceName).toBe('Pixel_8_API_35');
    expect(parser.info().codecId).toBe(0x68323634);
    expect(packets).toHaveLength(2);
    expect(packets[0]).toEqual({ kind: 'session', width: 540, height: 1200 });
    expect(packets[1]?.kind).toBe('frame');
    if (packets[1]?.kind === 'frame') {
      expect(packets[1].config).toBe(true);
      expect(packets[1].payload).toEqual(payload);
    }
  });
});

describe('JpegFrameSplitter', () => {
  test('extracts multiple JPEG images split across arbitrary buffer boundaries', () => {
    const splitter = new JpegFrameSplitter();
    const img1 = Buffer.from([0xff, 0xd8, 0x11, 0x22, 0xff, 0xd9]);
    const img2 = Buffer.from([0xff, 0xd8, 0x33, 0x44, 0x55, 0xff, 0xd9]);
    const combined = Buffer.concat([Buffer.from([0x00]), img1, img2]);

    const a = splitter.push(combined.subarray(0, 4));
    const b = splitter.push(combined.subarray(4, 10));
    const c = splitter.push(combined.subarray(10));

    expect([...a, ...b, ...c]).toEqual([img1, img2]);
  });

  test('handles split EOI across chunk boundaries without skipping bytes', () => {
    const splitter = new JpegFrameSplitter();
    const img = Buffer.from([0xff, 0xd8, 0xaa, 0xbb, 0xff, 0xd9]);
    const out1 = splitter.push(img.subarray(0, 5)); // ends on 0xff
    const out2 = splitter.push(img.subarray(5)); // begins with 0xd9
    expect(out1).toEqual([]);
    expect(out2).toEqual([img]);
  });
});

describe('FfmpegPacketFeeder AUD gating and backpressure recovery', () => {
  test('appends H264_AUD only after non-config H.264 frames and HEVC_AUD for HEVC', () => {
    const feeder = new FfmpegPacketFeeder();
    const writes: Buffer[] = [];
    const fakeStdin = {
      writableLength: 0,
      write: (chunk: Buffer) => {
        writes.push(chunk);
        return true;
      },
    };

    const sps = Buffer.from([0x00, 0x00, 0x00, 0x01, 0x67, 0x64, 0x00, 0x28]);
    const idr = Buffer.from([0x00, 0x00, 0x00, 0x01, 0x65, 0x88]);
    feeder.feed(fakeStdin, { kind: 'frame', config: true, keyframe: false, pts: 0n, payload: sps }, CODEC_ID_H264);
    expect(writes).toEqual([sps]);

    writes.length = 0;
    feeder.feed(fakeStdin, { kind: 'frame', config: false, keyframe: true, pts: 10n, payload: idr }, CODEC_ID_H264);
    expect(writes).toEqual([idr, H264_AUD]);

    writes.length = 0;
    const hevcFeeder = new FfmpegPacketFeeder();
    const hevcFrame = Buffer.from([0x00, 0x00, 0x00, 0x01, 0x26, 0x01]);
    hevcFeeder.feed(fakeStdin, { kind: 'frame', config: false, keyframe: true, pts: 20n, payload: hevcFrame }, CODEC_ID_HEVC);
    expect(writes).toEqual([hevcFrame, HEVC_AUD]);
  });

  test('ignores 16KB write() false returns below 2MB cap and gates P-frames until keyframe after >2MB overflow', () => {
    const feeder = new FfmpegPacketFeeder();
    const writes: Buffer[] = [];
    const fakeStdin = {
      writableLength: 64 * 1024, // > 16KB Node pipe highWaterMark, < 2MB cap
      write: (chunk: Buffer) => {
        writes.push(chunk);
        return false; // simulate backpressure signal below cap
      },
    };

    const cfg = Buffer.from([0x00, 0x00, 0x00, 0x01, 0x67, 0x42, 0xe0, 0x1f]);
    const idr1 = Buffer.from([0x00, 0x00, 0x00, 0x01, 0x65, 0x01]);
    const p1 = Buffer.from([0x00, 0x00, 0x00, 0x01, 0x41, 0x02]);
    const p2 = Buffer.from([0x00, 0x00, 0x00, 0x01, 0x41, 0x03]);
    const idr2 = Buffer.from([0x00, 0x00, 0x00, 0x01, 0x65, 0x04]);

    feeder.feed(fakeStdin, { kind: 'frame', config: true, keyframe: false, pts: 0n, payload: cfg }, CODEC_ID_H264);
    expect(feeder.feed(fakeStdin, { kind: 'frame', config: false, keyframe: true, pts: 1n, payload: idr1 }, CODEC_ID_H264)).toBe(true);
    expect(feeder.feed(fakeStdin, { kind: 'frame', config: false, keyframe: false, pts: 2n, payload: p1 }, CODEC_ID_H264)).toBe(true);

    // Trigger >2MB congestion
    fakeStdin.writableLength = MAX_FFMPEG_STDIN_BYTES + 1;
    expect(feeder.feed(fakeStdin, { kind: 'frame', config: false, keyframe: false, pts: 3n, payload: p2 }, CODEC_ID_H264)).toBe(false);

    // Even after pipe drains, subsequent P-frames stay gated until next keyframe
    fakeStdin.writableLength = 0;
    writes.length = 0;
    expect(feeder.feed(fakeStdin, { kind: 'frame', config: false, keyframe: false, pts: 4n, payload: p2 }, CODEC_ID_H264)).toBe(false);
    expect(writes).toEqual([]);

    // Next IDR re-writes configHeader + keyframe + AUD
    expect(feeder.feed(fakeStdin, { kind: 'frame', config: false, keyframe: true, pts: 5n, payload: idr2 }, CODEC_ID_H264)).toBe(true);
    expect(writes).toEqual([cfg, idr2, H264_AUD]);
  });

  test('fresh decoder gates orphan P-frames until live IDR and skips duplicate config after GOP replay', () => {
    const feeder = new FfmpegPacketFeeder();
    const writes: Buffer[] = [];
    const fakeStdin = {
      writableLength: 0,
      write: (chunk: Buffer) => {
        writes.push(chunk);
        return true;
      },
    };
    const cfg = Buffer.from([0x00, 0x00, 0x00, 0x01, 0x67, 0x42, 0xe0, 0x1f]);
    const pFrame = Buffer.from([0x00, 0x00, 0x00, 0x01, 0x41, 0x02]);
    const idr = Buffer.from([0x00, 0x00, 0x00, 0x01, 0x65, 0x04]);

    // Default waitForKeyframe=true drops orphan P-frames on mid-stream attach
    feeder.resetForDecoder(cfg);
    expect(feeder.feed(fakeStdin, { kind: 'frame', config: false, keyframe: false, pts: 1n, payload: pFrame }, CODEC_ID_H264)).toBe(false);
    expect(writes).toEqual([]);
    expect(feeder.feed(fakeStdin, { kind: 'frame', config: false, keyframe: true, pts: 2n, payload: idr }, CODEC_ID_H264)).toBe(true);
    expect(writes).toEqual([cfg, idr, H264_AUD]);

    // Replay mode (alreadySentConfig=true) feeds self-contained GOP IDR without duplicating configHeader
    writes.length = 0;
    const combinedReplayIdr = Buffer.concat([cfg, idr]);
    feeder.resetForDecoder(cfg, false, true);
    expect(feeder.feed(fakeStdin, { kind: 'frame', config: false, keyframe: true, pts: 0n, payload: combinedReplayIdr }, CODEC_ID_H264)).toBe(true);
    expect(writes).toEqual([combinedReplayIdr, H264_AUD]);

    // Overflowed GOP replay requires next live IDR before accepting live P-frames
    writes.length = 0;
    feeder.requireKeyframe();
    expect(feeder.feed(fakeStdin, { kind: 'frame', config: false, keyframe: false, pts: 3n, payload: pFrame }, CODEC_ID_H264)).toBe(false);
    expect(writes).toEqual([]);
  });
});

describe('parseAvcCodecFromAnnexB', () => {
  test('parses 4-byte and 3-byte Annex-B SPS with RBSP unescaping', () => {
    const fourByte = Buffer.from([
      0x00, 0x00, 0x00, 0x01, 0x09, 0xf0, // AUD
      0x00, 0x00, 0x00, 0x01, 0x67, 0x64, 0x00, 0x28, // High L4.0
      0x00, 0x00, 0x00, 0x01, 0x68, 0xee, 0x3c, 0x80,
    ]);
    expect(parseAvcCodecFromAnnexB(fourByte)).toBe('avc1.640028');

    const threeByteRbsp = Buffer.from([
      0x00, 0x00, 0x01, 0x67, 0x00, 0x00, 0x03, 0x00, 0x1f,
    ]);
    expect(parseAvcCodecFromAnnexB(threeByteRbsp)).toBe('avc1.000000');

    expect(parseAvcCodecFromAnnexB(Buffer.from([0x00, 0x00, 0x01, 0x68, 0xee]))).toBeNull();
  });
});

class FakeChildProcess extends EventEmitter {
  readonly stdin = new PassThrough();
  readonly stdout = new PassThrough();
  readonly stderr = new PassThrough();
  exitCode: number | null = null;
  signalCode: NodeJS.Signals | null = null;
  readonly killedSignals: Array<NodeJS.Signals | number | undefined> = [];

  kill(signal?: NodeJS.Signals | number): boolean {
    this.killedSignals.push(signal);
    if (this.exitCode === null && this.signalCode === null) {
      this.signalCode = typeof signal === 'string' ? signal : 'SIGKILL';
      queueMicrotask(() => this.emit('exit', null, this.signalCode));
    }
    return true;
  }

  forceExit(code: number): void {
    this.exitCode = code;
    this.emit('exit', code, null);
  }
}

function buildScrcpyHandshake(codecFourCc: 'h264' | 'h265', width: number, height: number): Buffer {
  const dummy = Buffer.from([0x00]);
  const name = Buffer.alloc(64);
  Buffer.from('Pixel_10').copy(name);
  const codec = Buffer.from(codecFourCc, 'ascii');
  const sessionMeta = Buffer.alloc(12);
  sessionMeta.writeUInt32BE(0x80000000, 0);
  sessionMeta.writeInt32BE(width, 4);
  sessionMeta.writeInt32BE(height, 8);
  return Buffer.concat([dummy, name, codec, sessionMeta]);
}

describe('ScrcpySession codec, jar caching fallback, ffmpeg hot-restart, and non-blocking stop', () => {
  test('uses video_codec=h265, stay_awake=false, cleanup=false, and -f hevc on ffmpeg', async () => {
    const execCalls: Array<{ bin: string; args: readonly string[] }> = [];
    const spawnCalls: Array<{ bin: string; args: readonly string[]; proc: FakeChildProcess }> = [];
    const serverSockets: net.Socket[] = [];
    let forwardPort = 0;

    const tcpServer = net.createServer((sock) => {
      serverSockets.push(sock);
      if (serverSockets.length === 1) {
        sock.write(buildScrcpyHandshake('h265', 720, 1600));
      }
    });
    await new Promise<void>((resolve) => tcpServer.listen(0, '127.0.0.1', resolve));
    const tcpPort = (tcpServer.address() as net.AddressInfo).port;

    let forwardRemovedResolve!: () => void;
    const forwardRemoved = new Promise<void>((r) => {
      forwardRemovedResolve = r;
    });

    const session = new ScrcpySession(
      'emulator-5554',
      {
        maxSize: 720,
        maxFps: 60,
        bitRate: 4_000_000,
        jpegQ: 6,
        codec: 'h265',
        lazyFfmpeg: true,
        deps: {
          execText: async (bin, args) => {
            execCalls.push({ bin, args });
            if (args[2] === 'forward' && args[3] !== '--remove') {
              forwardPort = Number(String(args[3]).replace('tcp:', ''));
              // Bridge allocated port -> mock scrcpy tcpServer
              const proxy = net.createServer((client) => {
                const upstream = net.createConnection({ host: '127.0.0.1', port: tcpPort });
                client.pipe(upstream);
                upstream.pipe(client);
              });
              await new Promise<void>((r) => proxy.listen(forwardPort, '127.0.0.1', r));
              proxy.unref();
              // Close proxy after test stops
              void forwardRemoved.then(() => proxy.close());
            }
            if (args[2] === 'forward' && args[3] === '--remove') {
              forwardRemovedResolve();
            }
            return { stdout: '', stderr: '', code: 0 };
          },
          spawn: (bin, args) => {
            const proc = new FakeChildProcess();
            spawnCalls.push({ bin, args: [...args], proc });
            return proc as unknown as ChildProcessWithoutNullStreams;
          },
        },
      },
      { onFrame: () => undefined },
      {
        sdkRoot: null,
        adb: '/usr/bin/adb',
        emulator: null,
        scrcpyServer: '/tmp/scrcpy-server',
        ffmpeg: '/usr/bin/ffmpeg',
      },
    );

    await session.start();
    await new Promise((r) => setTimeout(r, 30));

    expect(execCalls[0]?.args).toContain('push');
    const serverSpawn = spawnCalls[0]!;
    expect(serverSpawn.args).toContain('video_codec=h265');
    expect(serverSpawn.args).toContain('stay_awake=false');
    expect(serverSpawn.args).toContain('cleanup=false');
    expect(session.currentCodecId()).toBe(CODEC_ID_HEVC);

    // Lazy ffmpeg: setJpegQuality updates jpegQ without spawning ffmpeg when no JPEG consumer active
    expect(session.setJpegQuality(4)).toBe(false);
    expect(session.getJpegQ()).toBe(4);
    expect(spawnCalls).toHaveLength(1);

    // Activating decoder spawns ffmpeg with -f hevc and -q:v 4
    expect(session.ensureDecoder()).toBe(true);
    expect(spawnCalls).toHaveLength(2);
    const ffmpeg1 = spawnCalls[1]!;
    expect(ffmpeg1.args[ffmpeg1.args.indexOf('-f') + 1]).toBe('hevc');
    expect(ffmpeg1.args[ffmpeg1.args.indexOf('-q:v') + 1]).toBe('4');
    expect(ffmpeg1.args).not.toContain('-strict');
    expect(ffmpeg1.args[ffmpeg1.args.indexOf('-vf') + 1]).toBe(
      'scale=in_range=auto:out_range=full:in_color_matrix=auto:out_color_matrix=bt601,format=yuvj420p',
    );

    // Hot-restarting JPEG quality kills only ffmpeg1 and spawns ffmpeg2 with -q:v 9 without touching serverProc
    const replayPayload = Buffer.from([0x00, 0x00, 0x00, 0x01, 0x26, 0x01]);
    expect(session.setJpegQuality(9, [{ raw: replayPayload, keyframe: true }])).toBe(true);
    expect(spawnCalls).toHaveLength(3);
    expect(ffmpeg1.proc.killedSignals).toEqual(['SIGKILL']);
    expect(serverSpawn.proc.killedSignals).toEqual([]);
    const ffmpeg2 = spawnCalls[2]!;
    expect(ffmpeg2.args[ffmpeg2.args.indexOf('-f') + 1]).toBe('hevc');
    expect(ffmpeg2.args[ffmpeg2.args.indexOf('-q:v') + 1]).toBe('9');

    await session.stop();
    for (const s of serverSockets) s.destroy();
    tcpServer.close();
  });

  test('skipPush skips adb push on success and retries once with push when server exits early', async () => {
    const execCalls: string[][] = [];
    let jarPushedCount = 0;
    let jarInvalidatedCount = 0;
    let launchAttempt = 0;
    const proxies: net.Server[] = [];

    const tcpServer = net.createServer((sock) => {
      if (launchAttempt >= 2) {
        sock.write(buildScrcpyHandshake('h264', 1080, 2400));
      } else {
        sock.destroy();
      }
    });
    await new Promise<void>((resolve) => tcpServer.listen(0, '127.0.0.1', resolve));
    const tcpPort = (tcpServer.address() as net.AddressInfo).port;

    const session = new ScrcpySession(
      'emulator-5554',
      {
        maxSize: 1080,
        codec: 'h264',
        lazyFfmpeg: true,
        skipPush: true,
        onJarPushed: () => {
          jarPushedCount += 1;
        },
        onJarInvalidated: () => {
          jarInvalidatedCount += 1;
        },
        deps: {
          execText: async (_bin, args) => {
            execCalls.push([...args]);
            if (args[2] === 'forward' && args[3] !== '--remove') {
              const port = Number(String(args[3]).replace('tcp:', ''));
              const proxy = net.createServer((client) => {
                const upstream = net.createConnection({ host: '127.0.0.1', port: tcpPort });
                client.pipe(upstream);
                upstream.pipe(client);
              });
              await new Promise<void>((r) => proxy.listen(port, '127.0.0.1', r));
              proxies.push(proxy);
            }
            return { stdout: '', stderr: '', code: 0 };
          },
          spawn: () => {
            launchAttempt += 1;
            const proc = new FakeChildProcess();
            if (launchAttempt === 1) {
              // Simulate missing jar on first attempt -> immediate ClassNotFoundException exit
              setTimeout(() => {
                proc.stderr.write('java.lang.ClassNotFoundException: com.genymobile.scrcpy.Server');
                proc.forceExit(1);
              }, 10);
            }
            return proc as unknown as ChildProcessWithoutNullStreams;
          },
        },
      },
      { onFrame: () => undefined },
      {
        sdkRoot: null,
        adb: '/usr/bin/adb',
        emulator: null,
        scrcpyServer: '/tmp/scrcpy-server',
        ffmpeg: '/usr/bin/ffmpeg',
      },
    );

    await session.start();
    expect(launchAttempt).toBe(2);
    expect(jarInvalidatedCount).toBe(1);
    expect(jarPushedCount).toBe(1);
    expect(execCalls.filter((a) => a[2] === 'push')).toHaveLength(1);

    // Decoupled stop({ waitForForwardCleanup: false }) returns immediately even if forward --remove is slow
    await session.stop({ waitForForwardCleanup: false });
    for (const p of proxies) p.close();
    tcpServer.close();
  });

  test('stop({ waitForForwardCleanup: false }) does not block on slow adb forward --remove', async () => {
    let releaseForwardRemove!: () => void;
    const forwardRemoveGate = new Promise<void>((r) => {
      releaseForwardRemove = r;
    });
    const proxies: net.Server[] = [];
    let serverProc: FakeChildProcess | null = null;
    const tcpServer = net.createServer((sock) => {
      sock.write(buildScrcpyHandshake('h264', 1080, 2400));
      sock.on('close', () => {
        serverProc?.forceExit(0);
      });
    });
    await new Promise<void>((resolve) => tcpServer.listen(0, '127.0.0.1', resolve));
    const tcpPort = (tcpServer.address() as net.AddressInfo).port;

    const session = new ScrcpySession(
      'emulator-5554',
      {
        maxSize: 1080,
        lazyFfmpeg: true,
        skipPush: true,
        deps: {
          execText: async (_bin, args) => {
            if (args[2] === 'forward' && args[3] === '--remove') {
              await forwardRemoveGate;
            } else if (args[2] === 'forward') {
              const port = Number(String(args[3]).replace('tcp:', ''));
              const proxy = net.createServer((client) => {
                const upstream = net.createConnection({ host: '127.0.0.1', port: tcpPort });
                client.pipe(upstream);
                upstream.pipe(client);
                client.on('close', () => upstream.destroy());
              });
              await new Promise<void>((r) => proxy.listen(port, '127.0.0.1', r));
              proxies.push(proxy);
            }
            return { stdout: '', stderr: '', code: 0 };
          },
          spawn: () => {
            serverProc = new FakeChildProcess();
            return serverProc as unknown as ChildProcessWithoutNullStreams;
          },
        },
      },
      { onFrame: () => undefined },
      {
        sdkRoot: null,
        adb: '/usr/bin/adb',
        emulator: null,
        scrcpyServer: '/tmp/scrcpy-server',
        ffmpeg: '/usr/bin/ffmpeg',
      },
    );

    await session.start();
    const stopFast = session.stop({ waitForForwardCleanup: false });
    // Concurrent default stop() while first stop is still waiting on serverProc/forward MUST await forwardRemoveGate
    const stopWait = session.stop();
    let stopWaitSettled = false;
    void stopWait.then(() => {
      stopWaitSettled = true;
    });

    const result = await Promise.race([
      stopFast.then(() => 'stopped'),
      new Promise<string>((r) => setTimeout(() => r('timed-out'), 200)),
    ]);
    expect(result).toBe('stopped');
    await new Promise((r) => setTimeout(r, 20));
    expect(stopWaitSettled).toBe(false);

    releaseForwardRemove();
    await stopWait;
    expect(stopWaitSettled).toBe(true);
    for (const p of proxies) p.close();
    tcpServer.close();
  });

  test('drains serverProc.stdout and ffmpeg.stderr, and clears ffmpegProc on unexpected exit with error callback', async () => {
    const errors: string[] = [];
    const spawnCalls: FakeChildProcess[] = [];
    const serverSockets: net.Socket[] = [];
    const proxies: net.Server[] = [];

    const tcpServer = net.createServer((sock) => {
      serverSockets.push(sock);
      sock.write(buildScrcpyHandshake('h264', 1080, 2400));
    });
    await new Promise<void>((resolve) => tcpServer.listen(0, '127.0.0.1', resolve));
    const tcpPort = (tcpServer.address() as net.AddressInfo).port;

    const session = new ScrcpySession(
      'emulator-5554',
      {
        maxSize: 1080,
        codec: 'h264',
        lazyFfmpeg: true,
        skipPush: true,
        deps: {
          execText: async (_bin, args) => {
            if (args[2] === 'forward' && args[3] !== '--remove') {
              const port = Number(String(args[3]).replace('tcp:', ''));
              const proxy = net.createServer((client) => {
                const upstream = net.createConnection({ host: '127.0.0.1', port: tcpPort });
                client.pipe(upstream);
                upstream.pipe(client);
              });
              await new Promise<void>((r) => proxy.listen(port, '127.0.0.1', r));
              proxies.push(proxy);
            }
            return { stdout: '', stderr: '', code: 0 };
          },
          spawn: () => {
            const proc = new FakeChildProcess();
            spawnCalls.push(proc);
            return proc as unknown as ChildProcessWithoutNullStreams;
          },
        },
      },
      {
        onFrame: () => undefined,
        onError: (err) => errors.push(err.message),
      },
      {
        sdkRoot: null,
        adb: '/usr/bin/adb',
        emulator: null,
        scrcpyServer: '/tmp/scrcpy-server',
        ffmpeg: '/usr/bin/ffmpeg',
      },
    );

    await session.start();
    const serverProc = spawnCalls[0]!;
    expect(serverProc.stdout.listenerCount('data')).toBeGreaterThan(0);

    expect(session.ensureDecoder()).toBe(true);
    const ffmpeg1 = spawnCalls[1]!;
    expect(ffmpeg1.stderr.listenerCount('data')).toBeGreaterThan(0);

    // Unexpected non-zero exit clears ffmpegProc, reports stderr tail via onError, and allows respawn
    ffmpeg1.stderr.write('Decoder unsupported profile');
    ffmpeg1.forceExit(1);
    expect(errors).toEqual(['Decoder unsupported profile']);
    expect(session.ensureDecoder()).toBe(true);
    expect(spawnCalls).toHaveLength(3);

    await session.stop();
    for (const s of serverSockets) s.destroy();
    for (const p of proxies) p.close();
    tcpServer.close();
  });
});
