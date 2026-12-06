import { describe, expect, test } from 'bun:test';
import {
  CODEC_ID_H264,
  CODEC_ID_HEVC,
  type ScrcpyClientCallbacks,
  type ScrcpySession,
  type ScrcpySessionOptions,
} from '../src/service/scrcpy.ts';
import { H264GopAccumulator, MAX_GOP_RAW_BYTES, StreamManager } from '../src/service/stream.ts';
import {
  DEFAULT_STREAM_CONFIG,
  matchingQualityPreset,
  needsScrcpyRestart,
  parseStreamConfigPatch,
  qualityStreamConfig,
  qualityStreamParams,
} from '../src/shared/types.ts';

describe('H264GopAccumulator', () => {
  const spsPps = Buffer.from([
    0x00, 0x00, 0x00, 0x01, 0x67, 0x64, 0x00, 0x28,
    0x00, 0x00, 0x00, 0x01, 0x68, 0xee, 0x3c, 0x80,
  ]);
  const idrA = Buffer.from([0x00, 0x00, 0x00, 0x01, 0x65, 0x11]);
  const pFrame1 = Buffer.from([0x00, 0x00, 0x00, 0x01, 0x41, 0x22]);
  const pFrame2 = Buffer.from([0x00, 0x00, 0x00, 0x01, 0x41, 0x33]);
  const idrB = Buffer.from([0x00, 0x00, 0x00, 0x01, 0x65, 0x44]);

  test('maintains K - 1 delta continuity across GOP boundaries and resets on session changes', () => {
    const gop = new H264GopAccumulator();
    gop.resetSession(1080, 2400, CODEC_ID_H264);
    expect(gop.query(0)).toEqual({ kind: 'wait' });

    // Standalone config updates codec header without publishing a frame
    expect(
      gop.pushPacket({
        config: true,
        keyframe: false,
        pts: 0n,
        payload: spsPps,
        codecId: CODEC_ID_H264,
        width: 1080,
        height: 2400,
      }),
    ).toBe(false);
    expect(gop.query(0)).toEqual({ kind: 'wait' });

    // IDR #1 -> seq 1 (K=1), prepends SPS+PPS, normalizes timestampUs to 0
    expect(
      gop.pushPacket({
        config: false,
        keyframe: true,
        pts: 5_000_000_000n,
        payload: idrA,
        codecId: CODEC_ID_H264,
        width: 1080,
        height: 2400,
      }),
    ).toBe(true);
    gop.pushPacket({
      config: false,
      keyframe: false,
      pts: 5_000_033_333n,
      payload: pFrame1,
      codecId: CODEC_ID_H264,
      width: 1080,
      height: 2400,
    });
    gop.pushPacket({
      config: false,
      keyframe: false,
      pts: 5_000_066_666n,
      payload: pFrame2,
      codecId: CODEC_ID_H264,
      width: 1080,
      height: 2400,
    });

    const coldJoin = gop.query(0);
    expect(coldJoin.kind).toBe('h264');
    if (coldJoin.kind === 'h264') {
      expect(coldJoin.reset).toBe(true);
      expect(coldJoin.codec).toBe('avc1.640028');
      expect(coldJoin.packets.map((p) => p.seq)).toEqual([1, 2, 3]);
      expect(coldJoin.packets[0]!.raw).toEqual(Buffer.concat([spsPps, idrA]));
      expect(coldJoin.packets[0]!.timestampUs).toBe(0);
      expect(coldJoin.packets[1]!.timestampUs).toBe(33_333);
    }

    const delta = gop.query(1);
    expect(delta.kind).toBe('h264');
    if (delta.kind === 'h264') {
      expect(delta.reset).toBe(false);
      expect(delta.packets.map((p) => p.seq)).toEqual([2, 3]);
    }
    expect(gop.query(3)).toEqual({ kind: 'wait' });

    // GOP #2 starts at seq 4 (K = 4); caught-up client at after = 3 (K - 1) must get reset: false!
    gop.pushPacket({
      config: false,
      keyframe: true,
      pts: 5_001_000_000n,
      payload: idrB,
      codecId: CODEC_ID_H264,
      width: 1080,
      height: 2400,
    });
    const crossGop = gop.query(3);
    expect(crossGop.kind).toBe('h264');
    if (crossGop.kind === 'h264') {
      expect(crossGop.reset).toBe(false);
      expect(crossGop.packets.map((p) => p.seq)).toEqual([4]);
    }

    // Late/lagged client with after = 1 (< K - 1) gets reset: true with new GOP
    const lagged = gop.query(1);
    expect(lagged.kind).toBe('h264');
    if (lagged.kind === 'h264') {
      expect(lagged.reset).toBe(true);
      expect(lagged.packets.map((p) => p.seq)).toEqual([4]);
    }

    // Dimension/session reset invalidates continuity for clients at seq 4
    gop.resetSession(2400, 1080, CODEC_ID_H264);
    gop.pushPacket({
      config: true,
      keyframe: false,
      pts: 0n,
      payload: spsPps,
      codecId: CODEC_ID_H264,
      width: 2400,
      height: 1080,
    });
    gop.pushPacket({
      config: false,
      keyframe: true,
      pts: 1000n,
      payload: idrA,
      codecId: CODEC_ID_H264,
      width: 2400,
      height: 1080,
    });
    const postResize = gop.query(4);
    expect(postResize.kind).toBe('h264');
    if (postResize.kind === 'h264') {
      expect(postResize.reset).toBe(true);
      expect(postResize.width).toBe(2400);
      expect(postResize.height).toBe(1080);
      expect(postResize.packets.map((p) => p.seq)).toEqual([5]);
    }
  });

  test('tail-gates P-frames when GOP exceeds 4MB and falls back cleanly on oversized IDR or non-H264', () => {
    const gop = new H264GopAccumulator();
    gop.resetSession(1080, 2400, CODEC_ID_H264);
    gop.pushPacket({
      config: true,
      keyframe: false,
      pts: 0n,
      payload: spsPps,
      codecId: CODEC_ID_H264,
      width: 1080,
      height: 2400,
    });
    gop.pushPacket({
      config: false,
      keyframe: true,
      pts: 0n,
      payload: idrA,
      codecId: CODEC_ID_H264,
      width: 1080,
      height: 2400,
    });

    const hugeP = Buffer.alloc(MAX_GOP_RAW_BYTES, 0x41);
    expect(
      gop.pushPacket({
        config: false,
        keyframe: false,
        pts: 33_000n,
        payload: hugeP,
        codecId: CODEC_ID_H264,
        width: 1080,
        height: 2400,
      }),
    ).toBe(false);
    // Subsequent small P-frame in the overflowed GOP is also tail-gated
    expect(
      gop.pushPacket({
        config: false,
        keyframe: false,
        pts: 66_000n,
        payload: pFrame1,
        codecId: CODEC_ID_H264,
        width: 1080,
        height: 2400,
      }),
    ).toBe(false);
    expect(gop.replayPackets().map((p) => p.seq)).toEqual([1]);

    // Single IDR > 4MB switches query() to jpeg-fallback until next smaller IDR
    const hugeIdr = Buffer.alloc(MAX_GOP_RAW_BYTES + 100, 0x65);
    gop.pushPacket({
      config: false,
      keyframe: true,
      pts: 1_000_000n,
      payload: hugeIdr,
      codecId: CODEC_ID_H264,
      width: 1080,
      height: 2400,
    });
    expect(gop.query(0)).toEqual({ kind: 'jpeg-fallback', reason: 'oversized-idr' });

    // Non-H264 codec signals jpeg-fallback
    gop.resetSession(1080, 2400, CODEC_ID_HEVC);
    expect(gop.query(0)).toEqual({ kind: 'jpeg-fallback', reason: 'codec' });
  });
});

describe('qualityStreamParams & StreamManager', () => {
  test('maps presets cleanly and applies quality to inactive streams without starting them', async () => {
    expect(qualityStreamParams('full')).toEqual({
      maxSize: 0,
      maxFps: 30,
      bitRate: 8_000_000,
      jpegQ: 4,
    });
    expect(qualityStreamParams('balanced')).toEqual({
      maxSize: 1080,
      maxFps: 30,
      bitRate: 4_000_000,
      jpegQ: 6,
    });
    expect(qualityStreamParams('fast')).toEqual({
      maxSize: 720,
      maxFps: 15,
      bitRate: 1_500_000,
      jpegQ: 9,
    });

    const mgr = new StreamManager();
    const s = mgr.getOrCreate('emulator-5554', 'balanced', 'Pixel_10');
    await mgr.applyQuality('fast');
    expect(s.getQuality()).toBe('fast');
    expect(s.status().running).toBe(false);

    // Waiting on an idle stream wakes cleanly with null when stopped
    const waitPromise = s.waitForFrame(0, 5000);
    const videoWaitPromise = s.waitForVideo(0, 5000);
    await s.stop();
    expect(await waitPromise).toBeNull();
    expect(await videoWaitPromise).toBeNull();
    await mgr.stopAll();
  });
});

describe('StreamConfig helpers & parseStreamConfigPatch', () => {
  test('maps presets, detects custom configs, and distinguishes scrcpy restarts vs jpegQ-only changes', () => {
    expect(DEFAULT_STREAM_CONFIG).toEqual({
      maxSize: 1080,
      maxFps: 30,
      bitRate: 4_000_000,
      codec: 'h264',
      jpegQ: 6,
    });
    expect(matchingQualityPreset(qualityStreamConfig('full'))).toBe('full');
    expect(matchingQualityPreset(qualityStreamConfig('balanced'))).toBe('balanced');
    expect(matchingQualityPreset(qualityStreamConfig('fast'))).toBe('fast');
    expect(matchingQualityPreset({ ...DEFAULT_STREAM_CONFIG, maxFps: 60 })).toBe('custom');
    expect(matchingQualityPreset({ ...DEFAULT_STREAM_CONFIG, codec: 'h265' })).toBe('custom');
    expect(matchingQualityPreset({ ...DEFAULT_STREAM_CONFIG, jpegQ: 4 })).toBe('custom');

    expect(
      needsScrcpyRestart(DEFAULT_STREAM_CONFIG, { ...DEFAULT_STREAM_CONFIG, jpegQ: 2 }),
    ).toBe(false);
    expect(
      needsScrcpyRestart(DEFAULT_STREAM_CONFIG, { ...DEFAULT_STREAM_CONFIG, maxFps: 60 }),
    ).toBe(true);
    expect(
      needsScrcpyRestart(DEFAULT_STREAM_CONFIG, { ...DEFAULT_STREAM_CONFIG, maxSize: 720 }),
    ).toBe(true);
    expect(
      needsScrcpyRestart(DEFAULT_STREAM_CONFIG, { ...DEFAULT_STREAM_CONFIG, bitRate: 8_000_000 }),
    ).toBe(true);
    expect(
      needsScrcpyRestart(DEFAULT_STREAM_CONFIG, { ...DEFAULT_STREAM_CONFIG, codec: 'h265' }),
    ).toBe(true);
  });

  test('parseStreamConfigPatch strictly validates fields and rejects empty or invalid patches', () => {
    expect(parseStreamConfigPatch({ maxFps: 60, codec: 'h265' })).toEqual({
      maxFps: 60,
      codec: 'h265',
    });
    expect(parseStreamConfigPatch({ maxSize: 0, bitRate: 12_000_000, jpegQ: 2 })).toEqual({
      maxSize: 0,
      bitRate: 12_000_000,
      jpegQ: 2,
    });

    expect(parseStreamConfigPatch(null)).toBeNull();
    expect(parseStreamConfigPatch([])).toBeNull();
    expect(parseStreamConfigPatch({})).toBeNull();
    expect(parseStreamConfigPatch({ unknown: 1 })).toBeNull();
    expect(parseStreamConfigPatch({ codec: 'av1' })).toBeNull();
    expect(parseStreamConfigPatch({ codec: 'hevc' })).toBeNull();
    expect(parseStreamConfigPatch({ maxFps: 0 })).toBeNull();
    expect(parseStreamConfigPatch({ maxFps: 121 })).toBeNull();
    expect(parseStreamConfigPatch({ maxFps: 30.5 })).toBeNull();
    expect(parseStreamConfigPatch({ maxSize: -1 })).toBeNull();
    expect(parseStreamConfigPatch({ maxSize: 50 })).toBeNull();
    expect(parseStreamConfigPatch({ bitRate: 50_000 })).toBeNull();
    expect(parseStreamConfigPatch({ jpegQ: 0 })).toBeNull();
    expect(parseStreamConfigPatch({ jpegQ: 32 })).toBeNull();
  });
});

describe('DeviceStream & StreamManager config switching, jar cache, and coalescing', () => {
  test('caches pushed jar per serial, hot-restarts ffmpeg on jpegQ change, and coalesces concurrent setConfig calls', async () => {
    interface MockSessionRecord {
      readonly opts: ScrcpySessionOptions;
      readonly callbacks: ScrcpyClientCallbacks;
      readonly jpegCalls: Array<{ jpegQ: number; replayCount: number }>;
      readonly stopOpts: Array<{ waitForForwardCleanup?: boolean } | undefined>;
    }
    const created: MockSessionRecord[] = [];
    let releaseSecondStart!: () => void;
    let secondStartGate: Promise<void> | null = null;

    const mgr = new StreamManager({
      resolveBinaries: () => ({
        sdkRoot: null,
        adb: '/usr/bin/adb',
        emulator: null,
        scrcpyServer: '/nonexistent/scrcpy-server',
        ffmpeg: '/usr/bin/ffmpeg',
      }),
      createSession: (_serial, opts, callbacks) => {
        const rec: MockSessionRecord = {
          opts,
          callbacks,
          jpegCalls: [],
          stopOpts: [],
        };
        created.push(rec);
        const session = {
          dimensions: () => ({ width: 1080, height: 2400 }),
          currentCodecId: () => CODEC_ID_H264,
          start: async () => {
            if (!opts.skipPush) {
              opts.onJarPushed?.();
            }
            if (created.length === 2 && secondStartGate) {
              await secondStartGate;
            }
            callbacks.onSession?.({ width: 1080, height: 2400, codecId: CODEC_ID_H264 });
            callbacks.onVideoPacket?.({
              config: true,
              keyframe: false,
              pts: 0n,
              payload: Buffer.from([0x00, 0x00, 0x00, 0x01, 0x67, 0x42, 0xe0, 0x1f]),
              codecId: CODEC_ID_H264,
              width: 1080,
              height: 2400,
            });
            callbacks.onVideoPacket?.({
              config: false,
              keyframe: true,
              pts: 1000n,
              payload: Buffer.from([0x00, 0x00, 0x00, 0x01, 0x65, 0x11]),
              codecId: CODEC_ID_H264,
              width: 1080,
              height: 2400,
            });
          },
          ensureDecoder: () => true,
          setJpegQuality: (
            jpegQ: number,
            replayPackets?: readonly { readonly raw: Buffer; readonly keyframe: boolean }[],
          ) => {
            rec.jpegCalls.push({ jpegQ, replayCount: replayPackets?.length ?? 0 });
            return true;
          },
          stopDecoder: () => undefined,
          stop: async (stopOptions?: { readonly waitForForwardCleanup?: boolean }) => {
            rec.stopOpts.push(stopOptions);
            callbacks.onClose?.();
          },
        };
        return session as unknown as ScrcpySession;
      },
    });

    const stream = mgr.getOrCreate('emulator-5554', DEFAULT_STREAM_CONFIG, 'Pixel_10');
    await stream.ensureStarted();
    expect(created).toHaveLength(1);
    expect(created[0]!.opts.skipPush).toBe(false);
    expect(mgr.hasCachedJar('emulator-5554')).toBe(true);

    // Changing only jpegQ hot-restarts ffmpeg without restarting scrcpy-server
    await mgr.applyConfig({ ...DEFAULT_STREAM_CONFIG, jpegQ: 2 });
    expect(created).toHaveLength(1);
    expect(created[0]!.jpegCalls).toEqual([{ jpegQ: 2, replayCount: 1 }]);
    expect(stream.getQuality()).toBe('custom');

    // Concurrent setConfig calls coalesce latest-wins: c1 starts, c2 is skipped, c3 is applied
    secondStartGate = new Promise<void>((r) => {
      releaseSecondStart = r;
    });
    const p1 = stream.setConfig({ ...DEFAULT_STREAM_CONFIG, maxFps: 60, jpegQ: 2 });
    await new Promise((r) => setTimeout(r, 15));
    const p2 = stream.setConfig({ ...DEFAULT_STREAM_CONFIG, maxSize: 720, maxFps: 60, jpegQ: 2 });
    const p3 = stream.setConfig({
      ...DEFAULT_STREAM_CONFIG,
      maxSize: 540,
      maxFps: 15,
      codec: 'h265',
      jpegQ: 4,
    });
    releaseSecondStart();
    secondStartGate = null;
    await Promise.all([p1, p2, p3]);

    // Session 1 stopped with waitForForwardCleanup: false; Session 2 started (60fps), skipped 720p, Session 3 applied 540p h265
    expect(created).toHaveLength(3);
    expect(created[0]!.stopOpts).toEqual([{ waitForForwardCleanup: false }]);
    expect(created[1]!.opts.skipPush).toBe(true);
    expect(created[2]!.opts.skipPush).toBe(true);
    expect(created[2]!.opts.maxSize).toBe(540);
    expect(created[2]!.opts.maxFps).toBe(15);
    expect(created[2]!.opts.codec).toBe('h265');
    expect(created[2]!.opts.jpegQ).toBe(4);

    // Stopping serial via StreamManager clears cached jar key
    await mgr.stop('emulator-5554');
    expect(mgr.hasCachedJar('emulator-5554')).toBe(false);

    // Re-creating stream after stop pushes jar fresh again
    const stream2 = mgr.getOrCreate('emulator-5554', DEFAULT_STREAM_CONFIG, 'Pixel_10');
    await stream2.ensureStarted();
    expect(created).toHaveLength(4);
    expect(created[3]!.opts.skipPush).toBe(false);
    await mgr.stopAll();
  });

  test('stale ensureStarted(C1) queued behind setConfig(C1) + setConfig(C2) does not revert stream back to C1', async () => {
    const startedConfigs: Array<{ maxSize: number; maxFps: number; codec: string }> = [];
    let releaseFirstRestart!: () => void;
    let firstRestartGate: Promise<void> | null = null;
    let startCount = 0;

    const mgr = new StreamManager({
      resolveBinaries: () => ({
        sdkRoot: null,
        adb: '/usr/bin/adb',
        emulator: null,
        scrcpyServer: '/nonexistent/scrcpy-server',
        ffmpeg: '/usr/bin/ffmpeg',
      }),
      createSession: (_serial, opts, callbacks) => {
        const session = {
          dimensions: () => ({ width: 1080, height: 2400 }),
          currentCodecId: () => (opts.codec === 'h265' ? CODEC_ID_HEVC : CODEC_ID_H264),
          start: async () => {
            startCount += 1;
            startedConfigs.push({
              maxSize: opts.maxSize,
              maxFps: opts.maxFps ?? 30,
              codec: opts.codec ?? 'h264',
            });
            if (startCount === 2 && firstRestartGate) {
              await firstRestartGate;
            }
            callbacks.onSession?.({
              width: 1080,
              height: 2400,
              codecId: opts.codec === 'h265' ? CODEC_ID_HEVC : CODEC_ID_H264,
            });
          },
          ensureDecoder: () => true,
          setJpegQuality: () => false,
          stopDecoder: () => undefined,
          stop: async () => {
            callbacks.onClose?.();
          },
        };
        return session as unknown as ScrcpySession;
      },
    });

    const stream = mgr.getOrCreate('emulator-5554', DEFAULT_STREAM_CONFIG, 'Pixel_10');
    await stream.ensureStarted();
    expect(startedConfigs).toHaveLength(1);

    const c1 = { ...DEFAULT_STREAM_CONFIG, maxSize: 720, maxFps: 60 };
    const c2 = { ...DEFAULT_STREAM_CONFIG, maxSize: 540, maxFps: 15, codec: 'h265' as const };
    firstRestartGate = new Promise<void>((r) => {
      releaseFirstRestart = r;
    });

    const pSet1 = stream.setConfig(c1);
    await new Promise((r) => setTimeout(r, 15));
    // Polling endpoint captured stale C1 and queued ensureStarted(C1) while setConfig(C1) is restarting
    const pEnsureStale = stream.ensureStarted(c1);
    // Newer config C2 arrives before P1 finishes
    const pSet2 = stream.setConfig(c2);

    releaseFirstRestart();
    firstRestartGate = null;
    await Promise.all([pSet1, pEnsureStale, pSet2]);

    expect(stream.getConfig()).toEqual(c2);
    expect(startedConfigs.at(-1)).toEqual({ maxSize: 540, maxFps: 15, codec: 'h265' });
    // C1 started once in pSet1, C2 started once in pSet2 — C1 MUST NOT replay after C2
    expect(startedConfigs).toEqual([
      { maxSize: 1080, maxFps: 30, codec: 'h264' },
      { maxSize: 720, maxFps: 60, codec: 'h264' },
      { maxSize: 540, maxFps: 15, codec: 'h265' },
    ]);
    await mgr.stopAll();
  });
});
