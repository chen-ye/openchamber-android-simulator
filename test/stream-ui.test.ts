import { describe, expect, test } from 'bun:test';
import {
  DEFAULT_STREAM_CONFIG,
  qualityStreamConfig,
  type StreamConfig,
} from '../src/shared/types.ts';
import {
  createStreamConfigDispatcher,
  formatStreamTooltip,
  formatStreamTriggerLabel,
  resolveStoredStreamConfig,
} from '../src/frame/stream-controller.ts';

describe('stream UI helpers', () => {
  test('formatStreamTriggerLabel formats resolution, fps, and non-default H.265', () => {
    expect(formatStreamTriggerLabel(qualityStreamConfig('balanced'))).toBe('1080p · 30');
    expect(formatStreamTriggerLabel(qualityStreamConfig('full'))).toBe('Native · 30');
    expect(formatStreamTriggerLabel(qualityStreamConfig('fast'))).toBe('720p · 15');
    expect(
      formatStreamTriggerLabel({
        ...qualityStreamConfig('fast'),
        maxFps: 60,
        codec: 'h265',
      }),
    ).toBe('720p · 60 · H.265');
  });

  test('formatStreamTooltip summarizes full config and applying state', () => {
    const cfg = qualityStreamConfig('balanced');
    expect(formatStreamTooltip(cfg, false)).toBe(
      'Stream settings — 1080p · 30 fps · 4 Mbps · H.264 · Panel JPEG Medium (6)',
    );
    expect(formatStreamTooltip(cfg, true)).toBe(
      'Applying stream settings — 1080p · 30 fps · 4 Mbps · H.264 · Panel JPEG Medium (6)',
    );
  });

  test('resolveStoredStreamConfig prefers saved streamConfig and migrates legacy quality', () => {
    const custom: StreamConfig = {
      maxSize: 1440,
      maxFps: 60,
      bitRate: 12_000_000,
      codec: 'h265',
      jpegQ: 2,
    };
    expect(resolveStoredStreamConfig(custom, 'fast')).toEqual({
      config: custom,
      migratedFromLegacy: false,
    });

    expect(resolveStoredStreamConfig(undefined, 'full')).toEqual({
      config: qualityStreamConfig('full'),
      migratedFromLegacy: true,
    });

    expect(resolveStoredStreamConfig({ badKey: 1 }, 'fast')).toEqual({
      config: qualityStreamConfig('fast'),
      migratedFromLegacy: true,
    });

    expect(resolveStoredStreamConfig(undefined, 'unknown')).toEqual({
      config: null,
      migratedFromLegacy: false,
    });
  });
});

describe('createStreamConfigDispatcher', () => {
  test('preset clicks update optimistically at 0ms and dispatch immediately', async () => {
    let serverConfig: StreamConfig = { ...DEFAULT_STREAM_CONFIG };
    const sent: StreamConfig[] = [];
    const persisted: StreamConfig[] = [];
    let resolveSend: ((ok: boolean) => void) | null = null;

    const dispatcher = createStreamConfigDispatcher({
      getServerConfig: () => serverConfig,
      sendConfig: (cfg) => {
        sent.push(cfg);
        return new Promise<boolean>((resolve) => {
          resolveSend = (ok) => {
            if (ok) serverConfig = cfg;
            resolve(ok);
          };
        });
      },
      persistConfig: (cfg) => persisted.push(cfg),
      onChange: () => undefined,
      debounceMs: 180,
    });

    dispatcher.applyPreset('full');
    expect(dispatcher.getEffectiveConfig()).toEqual(qualityStreamConfig('full'));
    expect(dispatcher.isApplying()).toBe(true);
    expect(dispatcher.isRestarting()).toBe(true);
    expect(persisted).toEqual([qualityStreamConfig('full')]);
    expect(sent).toEqual([qualityStreamConfig('full')]);

    resolveSend!(true);
    await Promise.resolve();
    await Promise.resolve();

    expect(dispatcher.isApplying()).toBe(false);
    expect(dispatcher.getEffectiveConfig()).toEqual(qualityStreamConfig('full'));
    dispatcher.dispose();
  });

  test('rapid multi-knob edits coalesce within debounce window into one POST', async () => {
    let serverConfig: StreamConfig = { ...DEFAULT_STREAM_CONFIG };
    const sent: StreamConfig[] = [];

    const dispatcher = createStreamConfigDispatcher({
      getServerConfig: () => serverConfig,
      sendConfig: async (cfg) => {
        sent.push(cfg);
        serverConfig = cfg;
        return true;
      },
      persistConfig: () => undefined,
      onChange: () => undefined,
      debounceMs: 25,
    });

    dispatcher.applyPatch({ maxSize: 720 });
    dispatcher.applyPatch({ maxFps: 60 });
    dispatcher.applyPatch({ codec: 'h265' });

    expect(dispatcher.getEffectiveConfig()).toEqual({
      ...DEFAULT_STREAM_CONFIG,
      maxSize: 720,
      maxFps: 60,
      codec: 'h265',
    });
    expect(sent.length).toBe(0);

    await new Promise((r) => setTimeout(r, 60));

    expect(sent).toEqual([
      {
        ...DEFAULT_STREAM_CONFIG,
        maxSize: 720,
        maxFps: 60,
        codec: 'h265',
      },
    ]);
    dispatcher.dispose();
  });

  test('overlapping edits during in-flight POST serialize latest-wins and never drop clicks', async () => {
    let serverConfig: StreamConfig = { ...DEFAULT_STREAM_CONFIG };
    const sent: StreamConfig[] = [];
    const resolvers: Array<(ok: boolean) => void> = [];

    const dispatcher = createStreamConfigDispatcher({
      getServerConfig: () => serverConfig,
      sendConfig: (cfg) => {
        sent.push(cfg);
        return new Promise<boolean>((resolve) => {
          resolvers.push((ok) => {
            if (ok) serverConfig = cfg;
            resolve(ok);
          });
        });
      },
      persistConfig: () => undefined,
      onChange: () => undefined,
      debounceMs: 10,
    });

    // First immediate preset starts in-flight POST #1
    dispatcher.applyPreset('fast');
    expect(sent.length).toBe(1);

    // While #1 is in-flight, user tweaks two knobs and then picks another preset
    dispatcher.applyPatch({ maxFps: 60 });
    dispatcher.applyPreset('full');
    expect(dispatcher.getEffectiveConfig()).toEqual(qualityStreamConfig('full'));
    expect(sent.length).toBe(1);

    // Complete #1 -> dispatcher immediately flushes latest desired ('full')
    resolvers[0]!(true);
    await Promise.resolve();
    await Promise.resolve();

    expect(sent.length).toBe(2);
    expect(sent[1]).toEqual(qualityStreamConfig('full'));
    expect(dispatcher.getEffectiveConfig()).toEqual(qualityStreamConfig('full'));

    resolvers[1]!(true);
    await Promise.resolve();
    await Promise.resolve();

    expect(dispatcher.isApplying()).toBe(false);
    expect(dispatcher.getEffectiveConfig()).toEqual(qualityStreamConfig('full'));
    dispatcher.dispose();
  });

  test('JPEG-only tweak marks isRestarting false and failed POST reverts optimistic state & storage', async () => {
    const serverConfig: StreamConfig = { ...DEFAULT_STREAM_CONFIG };
    let resolveSend: ((ok: boolean) => void) | null = null;
    const restartingSnapshots: boolean[] = [];
    const persisted: StreamConfig[] = [];

    const dispatcher = createStreamConfigDispatcher({
      getServerConfig: () => serverConfig,
      sendConfig: () =>
        new Promise<boolean>((resolve) => {
          resolveSend = resolve;
        }),
      persistConfig: (cfg) => {
        persisted.push(cfg);
      },
      onChange: () => {
        if (dispatcher.isApplying()) {
          restartingSnapshots.push(dispatcher.isRestarting());
        }
      },
      debounceMs: 10,
    });

    dispatcher.applyPatch({ jpegQ: 2 });
    await new Promise((r) => setTimeout(r, 30));

    expect(dispatcher.isApplying()).toBe(true);
    expect(restartingSnapshots).toEqual([false]);

    // Simulate backend error -> optimistic state & storage revert cleanly to serverConfig
    resolveSend!(false);
    await Promise.resolve();
    await Promise.resolve();

    expect(dispatcher.isApplying()).toBe(false);
    expect(dispatcher.getEffectiveConfig()).toEqual(DEFAULT_STREAM_CONFIG);
    expect(persisted.at(-1)).toEqual(DEFAULT_STREAM_CONFIG);
    dispatcher.dispose();
  });
});
