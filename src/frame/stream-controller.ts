import {
  DEFAULT_STREAM_CONFIG,
  STREAM_BITRATE_OPTIONS,
  STREAM_CODEC_OPTIONS,
  STREAM_JPEG_Q_OPTIONS,
  needsScrcpyRestart,
  parseStreamConfigPatch,
  qualityStreamConfig,
  streamConfigEqual,
  type QualityPreset,
  type StreamConfig,
} from '../shared/types.ts';

export interface StreamPresetMeta {
  readonly id: QualityPreset;
  readonly label: string;
  readonly summary: string;
  readonly config: StreamConfig;
}

export const STREAM_PRESETS: readonly StreamPresetMeta[] = [
  {
    id: 'full',
    label: 'Native',
    summary: 'Native · 30 fps · 8 Mbps · H.264 · JPEG High (4)',
    config: qualityStreamConfig('full'),
  },
  {
    id: 'balanced',
    label: '1080p',
    summary: '1080p · 30 fps · 4 Mbps · H.264 · JPEG Medium (6)',
    config: qualityStreamConfig('balanced'),
  },
  {
    id: 'fast',
    label: '720p',
    summary: '720p · 15 fps · 1.5 Mbps · H.264 · JPEG Fast (9)',
    config: qualityStreamConfig('fast'),
  },
];

export function formatStreamTriggerLabel(cfg: StreamConfig): string {
  const res = cfg.maxSize === 0 ? 'Native' : `${cfg.maxSize}p`;
  const parts = [res, String(cfg.maxFps)];
  if (cfg.codec === 'h265') {
    parts.push('H.265');
  }
  return parts.join(' · ');
}

export function formatBitrateLabel(bitRate: number): string {
  const known = STREAM_BITRATE_OPTIONS.find((opt) => opt.value === bitRate);
  if (known) return known.label;
  const mbps = bitRate / 1_000_000;
  return `${Number.isInteger(mbps) ? mbps : mbps.toFixed(1)} Mbps`;
}

export function formatCodecLabel(codec: StreamConfig['codec']): string {
  return STREAM_CODEC_OPTIONS.find((opt) => opt.value === codec)?.label ?? codec.toUpperCase();
}

export function formatJpegQLabel(jpegQ: number): string {
  return STREAM_JPEG_Q_OPTIONS.find((opt) => opt.value === jpegQ)?.label ?? `q${jpegQ}`;
}

export function formatStreamTooltip(cfg: StreamConfig, applying: boolean): string {
  const res = cfg.maxSize === 0 ? 'Native' : `${cfg.maxSize}p`;
  const summary = `${res} · ${cfg.maxFps} fps · ${formatBitrateLabel(cfg.bitRate)} · ${formatCodecLabel(cfg.codec)} · Panel JPEG ${formatJpegQLabel(cfg.jpegQ)}`;
  return applying ? `Applying stream settings — ${summary}` : `Stream settings — ${summary}`;
}

export interface StoredStreamResolution {
  readonly config: StreamConfig | null;
  readonly migratedFromLegacy: boolean;
}

export function resolveStoredStreamConfig(
  savedStreamConfigRaw: unknown,
  savedLegacyQuality: unknown,
): StoredStreamResolution {
  const parsed = parseStreamConfigPatch(savedStreamConfigRaw);
  if (parsed) {
    return {
      config: { ...DEFAULT_STREAM_CONFIG, ...parsed },
      migratedFromLegacy: false,
    };
  }
  if (
    savedLegacyQuality === 'full' ||
    savedLegacyQuality === 'balanced' ||
    savedLegacyQuality === 'fast'
  ) {
    return {
      config: qualityStreamConfig(savedLegacyQuality),
      migratedFromLegacy: true,
    };
  }
  return { config: null, migratedFromLegacy: false };
}

export interface StreamConfigDispatcher {
  readonly getEffectiveConfig: () => StreamConfig;
  readonly isApplying: () => boolean;
  readonly isRestarting: () => boolean;
  readonly hasUserEdited: () => boolean;
  readonly applyPreset: (preset: QualityPreset) => void;
  readonly applyPatch: (patch: Partial<StreamConfig>) => void;
  readonly dispose: () => void;
}

export interface StreamConfigDispatcherOptions {
  readonly getServerConfig: () => StreamConfig;
  readonly sendConfig: (config: StreamConfig) => Promise<boolean>;
  readonly persistConfig: (config: StreamConfig) => void;
  readonly onChange: () => void;
  readonly debounceMs?: number;
}

export function createStreamConfigDispatcher(
  options: StreamConfigDispatcherOptions,
): StreamConfigDispatcher {
  const debounceMs = options.debounceMs ?? 180;
  let optimistic: StreamConfig | null = null;
  let desired: StreamConfig | null = null;
  let inFlight = false;
  let applyingRestart = false;
  let userEdited = false;
  let disposed = false;
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;

  function clearDebounce(): void {
    if (debounceTimer !== null) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
  }

  async function flush(): Promise<void> {
    if (disposed || inFlight || !desired) return;
    const target = desired;
    const serverConfig = options.getServerConfig();
    if (streamConfigEqual(serverConfig, target)) {
      optimistic = null;
      desired = null;
      applyingRestart = false;
      options.onChange();
      return;
    }

    inFlight = true;
    applyingRestart = needsScrcpyRestart(serverConfig, target);
    options.onChange();

    let sentOk = false;
    try {
      sentOk = await options.sendConfig(target);
    } catch {
      sentOk = false;
    }

    if (disposed) return;

    inFlight = false;
    applyingRestart = false;

    const latestDesired = desired;
    if (latestDesired && !streamConfigEqual(latestDesired, target)) {
      optimistic = latestDesired;
      options.onChange();
      if (debounceTimer === null) {
        void flush();
      }
      return;
    }

    clearDebounce();
    optimistic = null;
    desired = null;
    if (!sentOk) {
      options.persistConfig(options.getServerConfig());
    }
    options.onChange();
  }

  function schedule(next: StreamConfig, immediate: boolean): void {
    if (disposed) return;
    const currentEffective = optimistic ?? options.getServerConfig();
    if (streamConfigEqual(currentEffective, next) && !desired) {
      return;
    }

    userEdited = true;
    optimistic = next;
    desired = next;
    options.persistConfig(next);
    options.onChange();

    clearDebounce();
    if (immediate) {
      if (!inFlight) {
        void flush();
      }
      return;
    }

    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      void flush();
    }, debounceMs);
  }

  return {
    getEffectiveConfig: () => optimistic ?? options.getServerConfig(),
    isApplying: () => inFlight,
    isRestarting: () => inFlight && applyingRestart,
    hasUserEdited: () => userEdited,
    applyPreset: (preset: QualityPreset) => {
      schedule(qualityStreamConfig(preset), true);
    },
    applyPatch: (patch: Partial<StreamConfig>) => {
      const base = optimistic ?? options.getServerConfig();
      schedule({ ...base, ...patch }, false);
    },
    dispose: () => {
      disposed = true;
      clearDebounce();
    },
  };
}
