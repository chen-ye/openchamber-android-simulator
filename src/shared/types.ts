export type DeviceKind = 'avd' | 'emulator' | 'device';
export type DeviceState = 'booted' | 'booting' | 'off' | 'unauthorized' | 'offline';
export type QualityPreset = 'full' | 'balanced' | 'fast';
export type StreamCodec = 'h264' | 'h265';
export type AppearanceMode = 'light' | 'dark';
export type RotationDegrees = 0 | 90 | 180 | 270;

export interface StreamConfig {
  readonly maxSize: number;
  readonly maxFps: number;
  readonly bitRate: number;
  readonly codec: StreamCodec;
  readonly jpegQ: number;
}

export interface StreamOption<T> {
  readonly value: T;
  readonly label: string;
}

export const STREAM_MAX_SIZE_OPTIONS: readonly StreamOption<number>[] = [
  { value: 0, label: 'Native' },
  { value: 1440, label: '1440p' },
  { value: 1080, label: '1080p' },
  { value: 720, label: '720p' },
  { value: 540, label: '540p' },
];

export const STREAM_FPS_OPTIONS: readonly StreamOption<number>[] = [
  { value: 60, label: '60 fps' },
  { value: 30, label: '30 fps' },
  { value: 15, label: '15 fps' },
];

export const STREAM_BITRATE_OPTIONS: readonly StreamOption<number>[] = [
  { value: 12_000_000, label: '12 Mbps' },
  { value: 8_000_000, label: '8 Mbps' },
  { value: 4_000_000, label: '4 Mbps' },
  { value: 2_000_000, label: '2 Mbps' },
  { value: 1_500_000, label: '1.5 Mbps' },
  { value: 1_000_000, label: '1 Mbps' },
];

export const STREAM_CODEC_OPTIONS: readonly StreamOption<StreamCodec>[] = [
  { value: 'h264', label: 'H.264' },
  { value: 'h265', label: 'H.265' },
];

export const STREAM_JPEG_Q_OPTIONS: readonly StreamOption<number>[] = [
  { value: 2, label: 'Best (2)' },
  { value: 4, label: 'High (4)' },
  { value: 6, label: 'Medium (6)' },
  { value: 9, label: 'Fast (9)' },
  { value: 12, label: 'Low (12)' },
];

export interface AndroidDevice {
  readonly id: string;
  readonly serial: string | null;
  readonly avdName: string | null;
  readonly label: string;
  readonly kind: DeviceKind;
  readonly state: DeviceState;
  readonly model: string | null;
  readonly apiLevel: string | null;
  readonly transport: 'avd' | 'local' | 'usb' | 'tcp';
  readonly screenWidth: number | null;
  readonly screenHeight: number | null;
}

export interface StreamStatus {
  readonly running: boolean;
  readonly mode: 'scrcpy' | 'screencap' | 'off';
  readonly width: number;
  readonly height: number;
  readonly fps: number;
  readonly error: string | null;
}

export interface ToolAvailability {
  readonly adb: boolean;
  readonly emulator: boolean;
  readonly scrcpyServer: boolean;
  readonly ffmpeg: boolean;
}

export interface SimulatorState {
  readonly devices: readonly AndroidDevice[];
  readonly selectedId: string | null;
  readonly active: AndroidDevice | null;
  readonly stream: StreamStatus;
  readonly quality: QualityPreset | 'custom';
  readonly streamConfig: StreamConfig;
  readonly framed: boolean;
  readonly appearance: AppearanceMode | null;
  readonly rotation: RotationDegrees;
  readonly agentActive: boolean;
  readonly toolsAvailable: ToolAvailability;
  readonly lastAction: { readonly message: string; readonly at: number } | null;
  readonly disconnectedTcpTargets?: readonly string[];
}

export type PageFrame =
  | {
      readonly seq: number;
      readonly skipped?: false;
      readonly mime: 'image/jpeg' | 'image/png';
      readonly width: number;
      readonly height: number;
      readonly rotation: RotationDegrees;
      readonly data: string;
    }
  | {
      readonly seq: number;
      readonly skipped: true;
    };

export interface PageVideoPacket {
  readonly seq: number;
  readonly keyframe: boolean;
  readonly timestampUs: number;
  readonly data: string;
}

export type PageVideoResponse =
  | {
      readonly mode: 'h264';
      readonly reset: boolean;
      readonly codec: string;
      readonly width: number;
      readonly height: number;
      readonly rotation: RotationDegrees;
      readonly packets: readonly PageVideoPacket[];
    }
  | {
      readonly mode: 'jpeg-fallback';
      readonly reason?: 'codec' | 'screencap' | 'oversized-idr' | 'oversized-payload';
    };

export interface StreamPresetParams {
  readonly maxSize: number;
  readonly maxFps: number;
  readonly bitRate: number;
  readonly jpegQ: number;
}

export function qualityStreamParams(quality: QualityPreset): StreamPresetParams {
  switch (quality) {
    case 'full':
      return { maxSize: 0, maxFps: 30, bitRate: 8_000_000, jpegQ: 4 };
    case 'balanced':
      return { maxSize: 1080, maxFps: 30, bitRate: 4_000_000, jpegQ: 6 };
    case 'fast':
      return { maxSize: 720, maxFps: 15, bitRate: 1_500_000, jpegQ: 9 };
  }
}

export function qualityStreamConfig(quality: QualityPreset): StreamConfig {
  return { ...qualityStreamParams(quality), codec: 'h264' };
}

export const DEFAULT_STREAM_CONFIG: StreamConfig = qualityStreamConfig('balanced');

export function streamConfigEqual(a: StreamConfig, b: StreamConfig): boolean {
  return (
    a.maxSize === b.maxSize &&
    a.maxFps === b.maxFps &&
    a.bitRate === b.bitRate &&
    a.codec === b.codec &&
    a.jpegQ === b.jpegQ
  );
}

export function matchingQualityPreset(config: StreamConfig): QualityPreset | 'custom' {
  for (const preset of ['full', 'balanced', 'fast'] as const) {
    if (streamConfigEqual(config, qualityStreamConfig(preset))) {
      return preset;
    }
  }
  return 'custom';
}

export function needsScrcpyRestart(prev: StreamConfig, next: StreamConfig): boolean {
  return (
    prev.maxSize !== next.maxSize ||
    prev.maxFps !== next.maxFps ||
    prev.bitRate !== next.bitRate ||
    prev.codec !== next.codec
  );
}

const STREAM_CONFIG_KEYS = new Set<keyof StreamConfig>([
  'maxSize',
  'maxFps',
  'bitRate',
  'codec',
  'jpegQ',
]);

export function parseStreamConfigPatch(raw: unknown): Partial<StreamConfig> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }
  const entries = Object.entries(raw);
  if (entries.length === 0) {
    return null;
  }

  let maxSize: number | undefined;
  let maxFps: number | undefined;
  let bitRate: number | undefined;
  let codec: StreamCodec | undefined;
  let jpegQ: number | undefined;

  for (const [key, value] of entries) {
    if (!STREAM_CONFIG_KEYS.has(key as keyof StreamConfig)) {
      return null;
    }
    switch (key as keyof StreamConfig) {
      case 'maxSize': {
        if (
          typeof value !== 'number' ||
          !Number.isInteger(value) ||
          (value !== 0 && (value < 128 || value > 4096))
        ) {
          return null;
        }
        maxSize = value;
        break;
      }
      case 'maxFps': {
        if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 120) {
          return null;
        }
        maxFps = value;
        break;
      }
      case 'bitRate': {
        if (
          typeof value !== 'number' ||
          !Number.isInteger(value) ||
          value < 100_000 ||
          value > 50_000_000
        ) {
          return null;
        }
        bitRate = value;
        break;
      }
      case 'codec': {
        if (value !== 'h264' && value !== 'h265') {
          return null;
        }
        codec = value;
        break;
      }
      case 'jpegQ': {
        if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 31) {
          return null;
        }
        jpegQ = value;
        break;
      }
    }
  }

  return {
    ...(maxSize !== undefined ? { maxSize } : {}),
    ...(maxFps !== undefined ? { maxFps } : {}),
    ...(bitRate !== undefined ? { bitRate } : {}),
    ...(codec !== undefined ? { codec } : {}),
    ...(jpegQ !== undefined ? { jpegQ } : {}),
  };
}

export interface UiNode {
  readonly index: number;
  readonly depth: number;
  readonly parentIndex: number | null;
  readonly text: string;
  readonly contentDesc: string;
  readonly resourceId: string;
  readonly className: string;
  readonly packageName: string;
  readonly bounds: { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number };
  readonly center: { readonly x: number; readonly y: number };
  readonly clickable: boolean;
  readonly longClickable: boolean;
  readonly scrollable: boolean;
  readonly editable: boolean;
  readonly checkable: boolean;
  readonly checked: boolean;
  readonly selected: boolean;
  readonly password: boolean;
  readonly enabled: boolean;
  readonly focused: boolean;
  readonly hidden: boolean;
  readonly offScreen: boolean;
  readonly children?: readonly UiNode[];
}
