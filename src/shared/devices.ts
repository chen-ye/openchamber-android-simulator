import type { AndroidDevice } from './types.ts';

/**
 * Normalizes a TCP ADB target (`host[:port]`). Defaults missing ports to `:5555`
 * (matching `adb connect` behavior) while preserving explicit ports and IPv6 brackets.
 */
export function normalizeTcpAddress(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('[')) {
    return trimmed.includes(']:') ? trimmed : `${trimmed}:5555`;
  }
  const colonCount = (trimmed.match(/:/g) ?? []).length;
  if (colonCount === 0) return `${trimmed}:5555`;
  return trimmed;
}

export function parseSavedTcpTargets(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const norm = normalizeTcpAddress(item);
    if (!norm || seen.has(norm)) continue;
    seen.add(norm);
    out.push(norm);
  }
  return out;
}

export function addSavedTcpTarget(existing: readonly string[], target: string): string[] {
  const norm = normalizeTcpAddress(target);
  if (!norm) return [...existing];
  const next = parseSavedTcpTargets(existing);
  if (!next.includes(norm)) next.push(norm);
  return next;
}

export function removeSavedTcpTarget(existing: readonly string[], target: string): string[] {
  const trimmed = target.trim();
  const norm = normalizeTcpAddress(target);
  return parseSavedTcpTargets(existing).filter((entry) => entry !== trimmed && entry !== norm);
}

export function findDeviceMatch(
  devices: readonly AndroidDevice[],
  idOrSerial: string,
): AndroidDevice | null {
  const wanted = idOrSerial.trim();
  if (!wanted) return null;
  const direct = devices.find((d) => d.id === wanted || d.serial === wanted);
  if (direct) return direct;
  if (wanted.startsWith('avd:')) {
    const avd = wanted.slice(4);
    const byAvd = devices.find((d) => d.avdName === avd);
    if (byAvd) return byAvd;
  }
  const norm = normalizeTcpAddress(wanted);
  if (norm && norm !== wanted) {
    const byNorm = devices.find((d) => d.id === norm || d.serial === norm);
    if (byNorm) return byNorm;
  }
  return null;
}

export function missingSavedTcpTargets(
  savedTargets: readonly string[],
  devices: readonly AndroidDevice[],
  ignoredTargets: ReadonlySet<string> = new Set(),
): string[] {
  const present = new Set<string>();
  for (const d of devices) {
    if (d.id) {
      present.add(d.id);
      if (d.transport === 'tcp') present.add(normalizeTcpAddress(d.id));
    }
    if (d.serial) {
      present.add(d.serial);
      if (d.transport === 'tcp') present.add(normalizeTcpAddress(d.serial));
    }
  }
  const ignoredNorm = new Set<string>();
  for (const item of ignoredTargets) {
    const norm = normalizeTcpAddress(item);
    if (norm) ignoredNorm.add(norm);
  }
  const out: string[] = [];
  for (const raw of parseSavedTcpTargets(savedTargets)) {
    if (ignoredNorm.has(raw) || present.has(raw)) continue;
    out.push(raw);
  }
  return out;
}

export function canStopOrDisconnectDevice(dev: AndroidDevice | null | undefined): boolean {
  if (!dev?.serial) return false;
  if (dev.transport === 'tcp') {
    return (
      dev.state === 'booted' ||
      dev.state === 'booting' ||
      dev.state === 'offline' ||
      dev.state === 'unauthorized'
    );
  }
  return dev.kind === 'emulator' && (dev.state === 'booted' || dev.state === 'offline');
}
