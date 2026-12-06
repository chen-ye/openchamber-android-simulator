import { afterEach, describe, expect, test } from 'bun:test';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { JsonValue } from '@openchamber/sdk';
import plugin from '../plugin/src/index.ts';
import { createSimulatorService, type SimulatorServiceInstance } from '../src/service/server.ts';
import { writeServiceDiscovery } from '../src/service/state-file.ts';
import { statusActionId } from '../src/service/status.ts';
import {
  DEFAULT_STREAM_CONFIG,
  qualityStreamConfig,
  type AndroidDevice,
  type SimulatorState,
} from '../src/shared/types.ts';

const TOKEN = 'test-service-token';

function makeDevice(overrides: Partial<AndroidDevice> = {}): AndroidDevice {
  return {
    id: 'emulator-5554',
    serial: 'emulator-5554',
    avdName: 'Pixel_10',
    label: 'Pixel_10 (emulator-5554)',
    kind: 'emulator',
    state: 'booted',
    model: 'Pixel 10',
    apiLevel: '35',
    transport: 'local',
    screenWidth: 1080,
    screenHeight: 2400,
    ...overrides,
  };
}

async function startTestService(
  service: SimulatorServiceInstance,
): Promise<{ url: string; req: (method: string, path: string, body?: unknown) => Promise<{ status: number; json: Record<string, unknown> }> }> {
  await new Promise<void>((resolve) => {
    service.server.listen(0, '127.0.0.1', () => resolve());
  });
  const addr = service.server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  const url = `http://127.0.0.1:${port}`;
  return {
    url,
    req: async (method: string, path: string, body?: unknown) => {
      const res = await fetch(`${url}${path}`, {
        method,
        headers: {
          authorization: `Bearer ${TOKEN}`,
          ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      });
      const text = await res.text();
      return {
        status: res.status,
        json: text ? (JSON.parse(text) as Record<string, unknown>) : {},
      };
    },
  };
}

describe('Simulator HTTP service TCP connect & offline disconnect', () => {
  const cleanups: Array<() => Promise<void>> = [];

  afterEach(async () => {
    while (cleanups.length > 0) {
      const fn = cleanups.pop()!;
      await fn();
    }
  });

  test('POST /connect validates input, handles errors, deduplicates concurrent calls, and respects select', async () => {
    const usbBooted = makeDevice({
      id: 'adb-123',
      serial: 'adb-123',
      avdName: null,
      label: 'Pixel 11 Pro (adb-123)',
      kind: 'device',
      model: 'Pixel 11 Pro',
      transport: 'usb',
    });
    let devices: AndroidDevice[] = [usbBooted];
    let connectCalls = 0;
    let releaseConnect!: () => void;
    let connectGate: Promise<void> | null = null;

    const service = createSimulatorService({
      token: TOKEN,
      deps: {
        resolveBinaries: () => ({
          sdkRoot: null,
          adb: '/usr/bin/adb',
          emulator: '/usr/bin/emulator',
          scrcpyServer: null,
          ffmpeg: null,
        }),
        discoverDevices: async () => devices,
        getAppearance: async () => 'dark',
        getRotation: async () => 0,
        connectTcpDevice: async (address) => {
          connectCalls += 1;
          if (connectGate) await connectGate;
          if (address.startsWith('10.0.0.99')) {
            throw new Error(`failed to connect to '${address}': Connection refused`);
          }
          const tcpDev = makeDevice({
            id: address,
            serial: address,
            avdName: null,
            label: `redroid14 x86 64 (${address})`,
            kind: 'device',
            model: 'redroid14 x86 64',
            apiLevel: '34',
            transport: 'tcp',
          });
          devices = [usbBooted, tcpDev];
          return `connected to ${address}`;
        },
      },
    });
    cleanups.push(() => service.stop());
    const { req } = await startTestService(service);

    // 1. Empty address returns 400
    const emptyRes = await req('POST', '/connect', { address: '   ' });
    expect(emptyRes.status).toBe(400);
    expect(emptyRes.json.error).toContain('address');

    // 2. Unreachable host returns 502 with error message
    const failRes = await req('POST', '/connect', { address: '10.0.0.99:5555' });
    expect(failRes.status).toBe(502);
    expect(String(failRes.json.error)).toContain('Connection refused');

    // 3. Initial state picks usbBooted
    const stateRes = await req('GET', '/state?refresh=1');
    expect(stateRes.status).toBe(200);
    expect((stateRes.json as unknown as SimulatorState).active?.id).toBe('adb-123');

    // 4. Concurrent connect with select: false deduplicates and preserves selectedId
    connectCalls = 0;
    connectGate = new Promise<void>((r) => {
      releaseConnect = r;
    });
    const p1 = req('POST', '/connect', { address: '100.71.193.2', select: false });
    const p2 = req('POST', '/connect', { address: '100.71.193.2:5555', select: false });
    await new Promise((r) => setTimeout(r, 30));
    releaseConnect();
    connectGate = null;
    const [r1, r2] = await Promise.all([p1, p2]);
    expect(connectCalls).toBe(1);
    expect(r1.status).toBe(200);
    expect(r2.status).toBe(200);
    expect(r1.json.connectedAddress).toBe('100.71.193.2:5555');
    expect(r1.json.connectedId).toBe('100.71.193.2:5555');
    expect((r1.json as unknown as SimulatorState).active?.id).toBe('adb-123');
    expect((r1.json as unknown as SimulatorState).devices.map((d) => d.id)).toContain(
      '100.71.193.2:5555',
    );

    // 5. Explicit connect (default select: true) switches active device to the newly connected TCP target
    const selRes = await req('POST', '/connect', { address: '100.71.193.2:5555' });
    expect(selRes.status).toBe(200);
    expect((selRes.json as unknown as SimulatorState).active?.id).toBe('100.71.193.2:5555');
  });

  test('POST /shutdown and POST /status disconnect offline and unauthorized TCP devices and emit events', async () => {
    const emitted: Array<{ topic: string; data: JsonValue | undefined }> = [];
    const offlineTcp = makeDevice({
      id: '100.71.193.2:5555',
      serial: '100.71.193.2:5555',
      avdName: null,
      label: '100.71.193.2:5555',
      kind: 'device',
      state: 'offline',
      model: null,
      apiLevel: null,
      transport: 'tcp',
    });
    const unauthTcp = makeDevice({
      id: '192.168.1.40:5555',
      serial: '192.168.1.40:5555',
      avdName: null,
      label: '192.168.1.40:5555',
      kind: 'device',
      state: 'unauthorized',
      model: null,
      apiLevel: null,
      transport: 'tcp',
    });

    let devices: AndroidDevice[] = [offlineTcp, unauthTcp];
    const disconnectedCalls: string[] = [];

    const service = createSimulatorService({
      token: TOKEN,
      host: {
        setInstructions: async () => ({ saved: true }),
        emit: async (topic, data) => {
          emitted.push({ topic, data });
          return { delivered: true };
        },
      },
      deps: {
        resolveBinaries: () => ({
          sdkRoot: null,
          adb: '/usr/bin/adb',
          emulator: null,
          scrcpyServer: null,
          ffmpeg: null,
        }),
        discoverDevices: async () => devices,
        shutdownDevice: async (serial) => {
          disconnectedCalls.push(serial);
          devices = devices.filter((d) => d.serial !== serial);
          return `Disconnected ${serial}`;
        },
      },
    });
    cleanups.push(() => service.stop());
    const { req } = await startTestService(service);

    // 1. Shutdown offline TCP target without specifying id (uses active offline TCP target!)
    await req('GET', '/state?refresh=1');
    const shutRes = await req('POST', '/shutdown', {});
    expect(shutRes.status).toBe(200);
    expect(disconnectedCalls).toEqual(['100.71.193.2:5555']);
    const shutState = shutRes.json as unknown as SimulatorState;
    expect(shutState.devices.map((d) => d.id)).toEqual(['192.168.1.40:5555']);
    expect(shutState.disconnectedTcpTargets).toContain('100.71.193.2:5555');

    // 2. Disconnect remaining unauthorized TCP target via Work Status POST /status
    const statusRes = await req('POST', '/status', {
      id: statusActionId('shutdown', '192.168.1.40:5555'),
    });
    expect(statusRes.status).toBe(200);
    expect(disconnectedCalls).toEqual(['100.71.193.2:5555', '192.168.1.40:5555']);
    expect(emitted).toEqual([
      {
        topic: 'tcp-disconnected',
        data: { serial: '100.71.193.2:5555', normalized: '100.71.193.2:5555' },
      },
      {
        topic: 'tcp-disconnected',
        data: { serial: '192.168.1.40:5555', normalized: '192.168.1.40:5555' },
      },
    ]);
  });

  test('GET /state?id=<target> clears active & selectedId on missing targets and resolves avd:<name>, and unnormalized POST /shutdown works', async () => {
    const emu = makeDevice({ id: 'emulator-5554', serial: 'emulator-5554', avdName: 'Pixel_10' });
    const tcp = makeDevice({
      id: '100.71.193.2:5555',
      serial: '100.71.193.2:5555',
      avdName: null,
      label: '100.71.193.2:5555',
      kind: 'device',
      state: 'offline',
      model: null,
      apiLevel: null,
      transport: 'tcp',
    });
    let devices: AndroidDevice[] = [emu, tcp];
    const disconnectedCalls: string[] = [];
    const emitted: Array<{ topic: string; data: JsonValue | undefined }> = [];

    const service = createSimulatorService({
      token: TOKEN,
      host: {
        setInstructions: async () => ({ saved: true }),
        emit: async (topic, data) => {
          emitted.push({ topic, data });
          return { delivered: true };
        },
      },
      deps: {
        resolveBinaries: () => ({
          sdkRoot: null,
          adb: '/usr/bin/adb',
          emulator: '/usr/bin/emulator',
          scrcpyServer: null,
          ffmpeg: null,
        }),
        discoverDevices: async () => devices,
        getAppearance: async () => 'light',
        getRotation: async () => 0,
        shutdownDevice: async (serial) => {
          disconnectedCalls.push(serial);
          devices = devices.filter((d) => d.serial !== serial);
          return `Disconnected ${serial}`;
        },
      },
    });
    cleanups.push(() => service.stop());
    const { req } = await startTestService(service);

    // Initialize global selectedId to emu
    const baseState = await req('GET', '/state?refresh=1');
    expect((baseState.json as unknown as SimulatorState).selectedId).toBe('emulator-5554');

    // Querying a missing tile target (e.g. unplugged TCP device) must return active: null AND selectedId: null
    const missingTileState = await req('GET', '/state?id=10.9.9.9:5555');
    expect(missingTileState.status).toBe(200);
    expect((missingTileState.json as unknown as SimulatorState).active).toBeNull();
    expect((missingTileState.json as unknown as SimulatorState).selectedId).toBeNull();

    // Querying avd:Pixel_10 resolves booted emulator-5554
    const avdTileState = await req('GET', '/state?id=avd:Pixel_10');
    expect((avdTileState.json as unknown as SimulatorState).active?.id).toBe('emulator-5554');
    expect((avdTileState.json as unknown as SimulatorState).selectedId).toBe('emulator-5554');

    // Unnormalized TCP address in POST /shutdown disconnects 100.71.193.2:5555 cleanly
    const shutPortless = await req('POST', '/shutdown', { id: '100.71.193.2' });
    expect(shutPortless.status).toBe(200);
    expect(disconnectedCalls).toEqual(['100.71.193.2:5555']);
    expect(emitted).toEqual([
      {
        topic: 'tcp-disconnected',
        data: { serial: '100.71.193.2:5555', normalized: '100.71.193.2:5555' },
      },
    ]);
  });

  test('POST /agent/tool shutdown on TCP target records tcp-disconnected and clears selection', async () => {
    const tcp = makeDevice({
      id: '100.71.193.2:5555',
      serial: '100.71.193.2:5555',
      avdName: null,
      label: '100.71.193.2:5555',
      kind: 'device',
      state: 'offline',
      model: null,
      apiLevel: null,
      transport: 'tcp',
    });
    let devices: AndroidDevice[] = [tcp];
    const emitted: Array<{ topic: string; data: JsonValue | undefined }> = [];

    const service = createSimulatorService({
      token: TOKEN,
      host: {
        setInstructions: async () => ({ saved: true }),
        emit: async (topic, data) => {
          emitted.push({ topic, data });
          return { delivered: true };
        },
      },
      deps: {
        resolveBinaries: () => ({
          sdkRoot: null,
          adb: '/usr/bin/adb',
          emulator: null,
          scrcpyServer: null,
          ffmpeg: null,
        }),
        discoverDevices: async () => devices,
        executeAgentTool: async () => {
          devices = [];
          return { serial: '100.71.193.2:5555', message: 'Disconnected 100.71.193.2:5555' };
        },
      },
    });
    cleanups.push(() => service.stop());
    const { req } = await startTestService(service);

    await req('GET', '/state?refresh=1');
    const agentRes = await req('POST', '/agent/tool', {
      tool: 'android_device',
      input: { action: 'shutdown', serial: '100.71.193.2:5555' },
    });
    expect(agentRes.status).toBe(200);
    expect(emitted).toEqual([
      {
        topic: 'tcp-disconnected',
        data: { serial: '100.71.193.2:5555', normalized: '100.71.193.2:5555' },
      },
    ]);
    const nextState = await req('GET', '/state');
    expect((nextState.json as unknown as SimulatorState).disconnectedTcpTargets).toContain(
      '100.71.193.2:5555',
    );
    expect((nextState.json as unknown as SimulatorState).selectedId).toBeNull();
  });

  test('POST /agent/tool isolates sessionId bindings from UI selectedId and other sessions', async () => {
    const emu = makeDevice({ id: 'emulator-5554', serial: 'emulator-5554', avdName: 'Pixel_10' });
    const tcp = makeDevice({
      id: '100.71.193.2:5555',
      serial: '100.71.193.2:5555',
      avdName: null,
      label: '100.71.193.2:5555',
      kind: 'device',
      transport: 'tcp',
    });
    let devices: AndroidDevice[] = [emu, tcp];
    const seenPreferred: Array<{ sessionId: string; preferredSerial: string | null | undefined }> = [];

    const service = createSimulatorService({
      token: TOKEN,
      deps: {
        resolveBinaries: () => ({
          sdkRoot: null,
          adb: '/usr/bin/adb',
          emulator: '/usr/bin/emulator',
          scrcpyServer: null,
          ffmpeg: null,
        }),
        discoverDevices: async () => devices,
        getAppearance: async () => 'dark',
        getRotation: async () => 0,
        executeAgentTool: async (tool, input, ctx) => {
          if (tool === 'android_device' && input.action === 'select') {
            const target = String(input.serial ?? '');
            ctx?.onSelectDevice?.(target);
            return { selected: devices.find((d) => d.serial === target) };
          }
          if (tool === 'android_device' && input.action === 'shutdown') {
            const target = String(input.serial ?? ctx?.preferredSerial ?? '');
            devices = devices.filter((d) => d.serial !== target);
            return { serial: target, message: `Disconnected ${target}` };
          }
          seenPreferred.push({
            sessionId: String(input.tag ?? ''),
            preferredSerial: ctx?.preferredSerial,
          });
          return { preferredSerial: ctx?.preferredSerial ?? null };
        },
      },
    });
    cleanups.push(() => service.stop());
    const { req } = await startTestService(service);

    // UI selects emulator-5554
    await req('GET', '/state?refresh=1');
    await req('POST', '/select', { id: 'emulator-5554' });

    // Unbound ses-a and ses-b MUST NOT inherit UI selectedId
    await req('POST', '/agent/tool', {
      sessionId: 'ses-a',
      tool: 'android_inspect',
      input: { action: 'layout', tag: 'a1' },
    });
    await req('POST', '/agent/tool', {
      sessionId: 'ses-b',
      tool: 'android_inspect',
      input: { action: 'layout', tag: 'b1' },
    });
    expect(seenPreferred).toEqual([
      { sessionId: 'a1', preferredSerial: null },
      { sessionId: 'b1', preferredSerial: null },
    ]);

    // ses-a selects TCP device; UI selectedId stays emulator-5554 and ses-b stays unbound
    await req('POST', '/agent/tool', {
      sessionId: 'ses-a',
      tool: 'android_device',
      input: { action: 'select', serial: '100.71.193.2:5555' },
    });
    const uiState = await req('GET', '/state');
    expect((uiState.json as unknown as SimulatorState).selectedId).toBe('emulator-5554');

    // ses-b selects emulator-5554; both sessions stay isolated
    await req('POST', '/agent/tool', {
      sessionId: 'ses-b',
      tool: 'android_device',
      input: { action: 'select', serial: 'emulator-5554' },
    });
    await req('POST', '/agent/tool', {
      sessionId: 'ses-a',
      tool: 'android_inspect',
      input: { action: 'layout', tag: 'a2' },
    });
    await req('POST', '/agent/tool', {
      sessionId: 'ses-b',
      tool: 'android_inspect',
      input: { action: 'layout', tag: 'b2' },
    });
    expect(seenPreferred.slice(2)).toEqual([
      { sessionId: 'a2', preferredSerial: '100.71.193.2:5555' },
      { sessionId: 'b2', preferredSerial: 'emulator-5554' },
    ]);

    // Shutting down 100.71.193.2:5555 clears ses-a's binding
    await req('POST', '/agent/tool', {
      sessionId: 'ses-a',
      tool: 'android_device',
      input: { action: 'shutdown', serial: '100.71.193.2:5555' },
    });
    await req('POST', '/agent/tool', {
      sessionId: 'ses-a',
      tool: 'android_inspect',
      input: { action: 'layout', tag: 'a3' },
    });
    expect(seenPreferred.at(-1)).toEqual({ sessionId: 'a3', preferredSerial: null });
  });

  test('tracks rotation and appearance per device serial independently', async () => {
    const emu = makeDevice({ id: 'emulator-5554', serial: 'emulator-5554', avdName: 'Pixel_10' });
    const tcp = makeDevice({
      id: '100.71.193.2:5555',
      serial: '100.71.193.2:5555',
      avdName: null,
      label: '100.71.193.2:5555',
      kind: 'device',
      transport: 'tcp',
    });
    const rotBySerial = new Map<string, 0 | 90 | 180 | 270>([
      ['emulator-5554', 0],
      ['100.71.193.2:5555', 0],
    ]);
    const appBySerial = new Map<string, 'light' | 'dark'>([
      ['emulator-5554', 'light'],
      ['100.71.193.2:5555', 'light'],
    ]);

    const service = createSimulatorService({
      token: TOKEN,
      deps: {
        resolveBinaries: () => ({
          sdkRoot: null,
          adb: '/usr/bin/adb',
          emulator: null,
          scrcpyServer: null,
          ffmpeg: null,
        }),
        discoverDevices: async () => [emu, tcp],
        getRotation: async (serial) => rotBySerial.get(serial) ?? 0,
        setRotation: async (serial, deg) => {
          const next = deg ?? 90;
          rotBySerial.set(serial, next);
          return next;
        },
        getAppearance: async (serial) => appBySerial.get(serial) ?? 'light',
        setAppearance: async (serial, mode) => {
          appBySerial.set(serial, mode);
          return mode;
        },
        executeAgentTool: async (tool, input) => {
          if (tool === 'android_device' && input.action === 'rotate') {
            return { serial: String(input.serial), rotation: Number(input.rotation) };
          }
          if (tool === 'android_device' && input.action === 'appearance') {
            return { serial: String(input.serial), appearance: String(input.appearance) };
          }
          return {};
        },
      },
    });
    cleanups.push(() => service.stop());
    const { req } = await startTestService(service);

    await req('GET', '/state?refresh=1');
    await req('POST', '/rotate', { id: 'emulator-5554', rotation: 90 });
    await req('POST', '/appearance', { id: '100.71.193.2:5555', mode: 'dark' });

    const emuState = await req('GET', '/state?id=emulator-5554');
    const tcpState = await req('GET', '/state?id=100.71.193.2:5555');
    expect((emuState.json as unknown as SimulatorState).rotation).toBe(90);
    expect((emuState.json as unknown as SimulatorState).appearance).toBe('light');
    expect((tcpState.json as unknown as SimulatorState).rotation).toBe(0);
    expect((tcpState.json as unknown as SimulatorState).appearance).toBe('dark');

    // Agent tool rotate/appearance also sync per-device cache
    await req('POST', '/agent/tool', {
      sessionId: 'ses-1',
      tool: 'android_device',
      input: { action: 'rotate', serial: '100.71.193.2:5555', rotation: 270 },
    });
    const tcpAfterAgent = await req('GET', '/state?id=100.71.193.2:5555');
    const emuAfterAgent = await req('GET', '/state?id=emulator-5554');
    expect((tcpAfterAgent.json as unknown as SimulatorState).rotation).toBe(270);
    expect((emuAfterAgent.json as unknown as SimulatorState).rotation).toBe(90);
  });

  test('rejects explicit off avd:<name> on UI mutation routes and queries appearance before toggling secondary device', async () => {
    const emu = makeDevice({ id: 'emulator-5554', serial: 'emulator-5554', avdName: 'Pixel_10' });
    const tcpDark = makeDevice({
      id: '100.71.193.2:5555',
      serial: '100.71.193.2:5555',
      avdName: null,
      label: '100.71.193.2:5555',
      kind: 'device',
      transport: 'tcp',
    });
    const offAvd = makeDevice({
      id: 'avd:Pixel_9',
      serial: null,
      avdName: 'Pixel_9',
      label: 'Pixel_9',
      kind: 'avd',
      state: 'off',
      transport: 'avd',
    });
    const rotated: string[] = [];
    const shutDown: string[] = [];
    const setAppCalls: Array<{ serial: string; mode: string }> = [];

    const service = createSimulatorService({
      token: TOKEN,
      deps: {
        resolveBinaries: () => ({
          sdkRoot: null,
          adb: '/usr/bin/adb',
          emulator: '/usr/bin/emulator',
          scrcpyServer: null,
          ffmpeg: null,
        }),
        discoverDevices: async () => [emu, tcpDark, offAvd],
        getRotation: async () => 0,
        setRotation: async (serial, deg) => {
          rotated.push(serial);
          return deg ?? 90;
        },
        getAppearance: async (serial) => (serial === '100.71.193.2:5555' ? 'dark' : 'light'),
        setAppearance: async (serial, mode) => {
          setAppCalls.push({ serial, mode });
          return mode;
        },
        shutdownDevice: async (serial) => {
          shutDown.push(serial);
          return `Shut down ${serial}`;
        },
      },
    });
    cleanups.push(() => service.stop());
    const { req } = await startTestService(service);

    // Populate devicesCache without syncing appearance/rotation metadata (simulates background poll)
    await service.refreshDevices(false);

    // Explicit off AVD must fail with 400 instead of falling back to booted emulator-5554
    const rotOff = await req('POST', '/rotate', { id: 'avd:Pixel_9', rotation: 90 });
    expect(rotOff.status).toBe(400);
    expect(rotated).toEqual([]);

    const shutOff = await req('POST', '/shutdown', { id: 'avd:Pixel_9' });
    expect(shutOff.status).toBe(400);
    expect(shutDown).toEqual([]);

    // Secondary dark device with uncached appearance must query getAppearance() and toggle to 'light'
    const appRes = await req('POST', '/appearance', { id: '100.71.193.2:5555' });
    expect(appRes.status).toBe(200);
    expect(setAppCalls).toEqual([{ serial: '100.71.193.2:5555', mode: 'light' }]);
  });

  test('POST /agent/tool shutdown clears avd: session bindings after onDeviceListChanged and omits UI selectedId mutation', async () => {
    const emu = makeDevice({ id: 'emulator-5554', serial: 'emulator-5554', avdName: 'Pixel_10' });
    const other = makeDevice({
      id: '100.71.193.2:5555',
      serial: '100.71.193.2:5555',
      avdName: null,
      label: '100.71.193.2:5555',
      kind: 'device',
      transport: 'tcp',
    });
    let devices: AndroidDevice[] = [emu, other];
    const events: string[] = [];
    const seenPreferred: Array<string | null | undefined> = [];

    const service = createSimulatorService({
      token: TOKEN,
      deps: {
        resolveBinaries: () => ({
          sdkRoot: null,
          adb: '/usr/bin/adb',
          emulator: '/usr/bin/emulator',
          scrcpyServer: null,
          ffmpeg: null,
        }),
        discoverDevices: async (booting = new Set()) =>
          devices.map((d) => (d.avdName && booting.has(d.avdName) ? { ...d, state: 'booting' as const } : d)),
        getAppearance: async () => 'light',
        getRotation: async () => 0,
        executeAgentTool: async (tool, input, ctx) => {
          if (tool === 'android_device' && input.action === 'select') {
            const id = String(input.serial ?? '');
            ctx?.onSelectDevice?.(id);
            return { selected: id };
          }
          if (tool === 'android_device' && input.action === 'boot') {
            ctx?.onBootStart?.('Pixel_9');
            events.push(`booting:${ctx?.bootingAvds?.has('Pixel_9') ?? false}`);
            ctx?.onBootEnd?.('Pixel_9');
            return { device: emu };
          }
          if (tool === 'android_device' && input.action === 'shutdown') {
            const serial = String(input.serial ?? '');
            await ctx?.onBeforeShutdown?.(serial);
            events.push('shutdownDevice');
            // Replace emulator-5554 with off AVD before onDeviceListChanged refreshes devicesCache
            devices = [
              makeDevice({
                id: 'avd:Pixel_10',
                serial: null,
                avdName: 'Pixel_10',
                label: 'Pixel_10',
                kind: 'avd',
                state: 'off',
                transport: 'avd',
              }),
              other,
            ];
            await ctx?.onDeviceListChanged?.();
            return { serial, message: `Shut down ${serial}` };
          }
          seenPreferred.push(ctx?.preferredSerial);
          return { preferredSerial: ctx?.preferredSerial ?? null };
        },
      },
    });
    cleanups.push(() => service.stop());
    const { req } = await startTestService(service);

    await req('GET', '/state?refresh=1');
    await req('POST', '/select', { id: '100.71.193.2:5555' });

    // Calling /agent/tool without sessionId must NOT mutate UI selectedId
    await req('POST', '/agent/tool', {
      tool: 'android_device',
      input: { action: 'select', serial: 'emulator-5554' },
    });
    const uiState = await req('GET', '/state');
    expect((uiState.json as unknown as SimulatorState).selectedId).toBe('100.71.193.2:5555');

    // Bind ses-avd using avd:Pixel_10, then shut down emulator-5554; onDeviceListChanged refreshes devicesCache first
    await req('POST', '/agent/tool', {
      sessionId: 'ses-avd',
      tool: 'android_device',
      input: { action: 'select', serial: 'avd:Pixel_10' },
    });
    await req('POST', '/agent/tool', {
      sessionId: 'ses-avd',
      tool: 'android_device',
      input: { action: 'shutdown', serial: 'emulator-5554' },
    });
    await req('POST', '/agent/tool', {
      sessionId: 'ses-avd',
      tool: 'android_inspect',
      input: { action: 'layout' },
    });
    expect(seenPreferred).toEqual([null]);

    // Boot hook exposes bootingAvds through ControllerContext
    await req('POST', '/agent/tool', {
      sessionId: 'ses-boot',
      tool: 'android_device',
      input: { action: 'boot', avd: 'Pixel_9' },
    });
    expect(events).toContain('booting:true');
  });

  test('singleflight coalesces concurrent refreshDevices while force:true waits and re-queries after mutations', async () => {
    let devices: AndroidDevice[] = [makeDevice({ id: 'emulator-5554', serial: 'emulator-5554' })];
    let discoverCount = 0;
    let releaseFirst!: () => void;
    let firstGate: Promise<void> | null = new Promise<void>((r) => {
      releaseFirst = r;
    });

    const service = createSimulatorService({
      token: TOKEN,
      deps: {
        resolveBinaries: () => ({
          sdkRoot: null,
          adb: '/usr/bin/adb',
          emulator: '/usr/bin/emulator',
          scrcpyServer: null,
          ffmpeg: null,
        }),
        discoverDevices: async () => {
          discoverCount += 1;
          if (discoverCount === 1 && firstGate) {
            await firstGate;
          }
          return devices;
        },
        getAppearance: async () => 'light',
        getRotation: async () => 0,
        shutdownDevice: async (serial) => {
          devices = devices.filter((d) => d.serial !== serial);
          return `Shut down ${serial}`;
        },
      },
    });
    cleanups.push(async () => {
      releaseFirst();
      await service.stop();
    });
    const { req } = await startTestService(service);

    // Concurrent non-forced refreshes share a single discoverDevices() execution
    const rA = req('GET', '/state?refresh=1');
    const rB = req('GET', '/state?refresh=1');
    await new Promise((r) => setTimeout(r, 20));
    expect(discoverCount).toBe(1);

    // Triggering POST /shutdown while initial discoverDevices is in-flight must wait and run a fresh post-mutation pass
    const shutPromise = req('POST', '/shutdown', { id: 'emulator-5554' });
    await new Promise((r) => setTimeout(r, 20));
    releaseFirst();
    firstGate = null;

    await Promise.all([rA, rB, shutPromise]);
    expect(discoverCount).toBe(2);
    const finalState = await req('GET', '/state');
    expect((finalState.json as unknown as SimulatorState).devices).toEqual([]);
  });

  test('GET /page/video returns 204 when unbooted and POST /surface/control handles missing frame safely', async () => {
    const emu = makeDevice({ id: 'emulator-5554', serial: 'emulator-5554' });
    const service = createSimulatorService({
      token: TOKEN,
      deps: {
        resolveBinaries: () => ({
          sdkRoot: null,
          adb: '/usr/bin/adb',
          emulator: null,
          scrcpyServer: null,
          ffmpeg: null,
        }),
        discoverDevices: async () => [emu],
        getAppearance: async () => 'light',
        getRotation: async () => 0,
      },
    });
    cleanups.push(() => service.stop());
    const { req, url } = await startTestService(service);

    await req('GET', '/state?refresh=1');
    const missingVideo = await fetch(`${url}/page/video?serial=missing&after=0&wait=0`, {
      headers: { authorization: `Bearer ${TOKEN}` },
    });
    expect(missingVideo.status).toBe(204);

    const ctrlRes = await fetch(`${url}/surface/control`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${TOKEN}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ controller: 'none' }),
    });
    expect(ctrlRes.status).toBe(204);
  });

  test('POST /rotate does not suppress subsequent uncached appearance sync during refreshDevices(true)', async () => {
    const emu = makeDevice({ id: 'emulator-5554', serial: 'emulator-5554' });
    let appearanceCalls = 0;

    const service = createSimulatorService({
      token: TOKEN,
      deps: {
        resolveBinaries: () => ({
          sdkRoot: null,
          adb: '/usr/bin/adb',
          emulator: null,
          scrcpyServer: null,
          ffmpeg: null,
        }),
        discoverDevices: async () => [emu],
        getAppearance: async () => {
          appearanceCalls += 1;
          return 'dark';
        },
        getRotation: async () => 0,
        setRotation: async (_serial, deg) => deg ?? 90,
      },
    });
    cleanups.push(() => service.stop());
    const { req } = await startTestService(service);

    // Populate devicesCache without syncing appearance/rotation metadata
    await service.refreshDevices(false);
    expect(appearanceCalls).toBe(0);

    // Rotating updates rotationSyncedAt only; subsequent refreshDevices(true) must still fetch appearance
    await req('POST', '/rotate', { id: 'emulator-5554', rotation: 90 });
    expect(appearanceCalls).toBe(0);

    const stateRes = await req('GET', '/state?refresh=1');
    expect(appearanceCalls).toBe(1);
    expect((stateRes.json as unknown as SimulatorState).appearance).toBe('dark');
    expect((stateRes.json as unknown as SimulatorState).rotation).toBe(90);
  });

  test('plugin forwards sessionID, honors AbortSignal without local fallback, and isolates sessions', async () => {
    const prevTmp = process.env.TMPDIR;
    const tempDir = mkdtempSync(path.join(os.tmpdir(), 'android-sim-plugin-test-'));
    process.env.TMPDIR = tempDir;
    cleanups.push(async () => {
      if (prevTmp === undefined) delete process.env.TMPDIR;
      else process.env.TMPDIR = prevTmp;
      rmSync(tempDir, { recursive: true, force: true });
    });

    const receivedCalls: Array<{ sessionId?: string; action?: unknown }> = [];
    let releaseSlow!: () => void;
    const slowGate = new Promise<void>((r) => {
      releaseSlow = r;
    });

    const service = createSimulatorService({
      token: TOKEN,
      deps: {
        resolveBinaries: () => ({
          sdkRoot: null,
          adb: '/usr/bin/adb',
          emulator: null,
          scrcpyServer: null,
          ffmpeg: null,
        }),
        discoverDevices: async () => [makeDevice({})],
        executeAgentTool: async (_tool, input, ctx) => {
          receivedCalls.push({
            sessionId: (input as { tag?: string }).tag,
            action: input.action,
          });
          if (input.action === 'scroll') {
            await slowGate;
          }
          return { preferredSerial: ctx?.preferredSerial ?? null };
        },
      },
    });
    cleanups.push(async () => {
      releaseSlow();
      await service.stop();
    });
    const { url } = await startTestService(service);
    const port = Number(new URL(url).port);
    writeServiceDiscovery({
      port,
      token: TOKEN,
      pid: process.pid,
      startedAt: Date.now(),
    });

    const registered = new Map<
      string,
      (
        input: Record<string, unknown>,
        context: { readonly sessionID: string; readonly signal?: AbortSignal },
      ) => Promise<{ content?: unknown }>
    >();
    await plugin.setup({
      tool: {
        transform: async (fn) => {
          fn({
            add: (def) => {
              registered.set(def.name, def.execute);
            },
          });
        },
      },
    });

    const inspectExec = registered.get('android_inspect')!;
    const inputExec = registered.get('android_input')!;

    // 1. Pre-aborted signal returns Aborted immediately without hitting service
    const preAbort = new AbortController();
    preAbort.abort();
    const preRes = await inspectExec(
      { action: 'layout' },
      { sessionID: 'ses-pre', signal: preAbort.signal },
    );
    expect(JSON.parse(String(preRes.content))).toEqual({ ok: false, error: 'Aborted' });
    expect(receivedCalls).toHaveLength(0);

    // 2. Normal execution reaches service with sessionID
    const okRes = await inspectExec({ action: 'layout', tag: 'normal' }, { sessionID: 'ses-ok' });
    expect(JSON.parse(String(okRes.content))).toEqual({ preferredSerial: null });
    expect(receivedCalls).toHaveLength(1);

    // 3. Mid-flight AbortSignal cancels HTTP request and does NOT fall back to local execution
    const midAbort = new AbortController();
    const midPromise = inputExec(
      { action: 'scroll', direction: 'down' },
      { sessionID: 'ses-mid', signal: midAbort.signal },
    );
    await new Promise((r) => setTimeout(r, 25));
    midAbort.abort();
    const midRes = await midPromise;
    expect(JSON.parse(String(midRes.content))).toEqual({ ok: false, error: 'Aborted' });
  });

  test('POST /stream-config validates patches, updates streamConfig + quality, and keeps POST /quality working', async () => {
    const emu = makeDevice({ id: 'emulator-5554', serial: 'emulator-5554' });
    const service = createSimulatorService({
      token: TOKEN,
      deps: {
        resolveBinaries: () => ({
          sdkRoot: null,
          adb: '/usr/bin/adb',
          emulator: null,
          scrcpyServer: null,
          ffmpeg: null,
        }),
        discoverDevices: async () => [emu],
        getAppearance: async () => 'light',
        getRotation: async () => 0,
      },
    });
    cleanups.push(() => service.stop());
    const { req } = await startTestService(service);

    const initial = await req('GET', '/state?refresh=1');
    expect(initial.status).toBe(200);
    const initialState = initial.json as unknown as SimulatorState;
    expect(initialState.quality).toBe('balanced');
    expect(initialState.streamConfig).toEqual(DEFAULT_STREAM_CONFIG);

    // Strict 400 validation on empty, unknown, out-of-range, and unsupported codec patches
    expect((await req('POST', '/stream-config', {})).status).toBe(400);
    expect((await req('POST', '/stream-config', { foo: 1 })).status).toBe(400);
    expect((await req('POST', '/stream-config', { codec: 'av1' })).status).toBe(400);
    expect((await req('POST', '/stream-config', { maxFps: 0 })).status).toBe(400);
    expect((await req('POST', '/stream-config', { jpegQ: 99 })).status).toBe(400);

    // Partial custom patch switches quality to 'custom' and merges into streamConfig
    const customRes = await req('POST', '/stream-config', { maxFps: 60, codec: 'h265' });
    expect(customRes.status).toBe(200);
    const customState = customRes.json as unknown as SimulatorState;
    expect(customState.quality).toBe('custom');
    expect(customState.streamConfig).toEqual({
      ...DEFAULT_STREAM_CONFIG,
      maxFps: 60,
      codec: 'h265',
    });

    // Patching back to exact preset values restores matching quality preset
    const restoredRes = await req('POST', '/stream-config', qualityStreamConfig('fast'));
    expect(restoredRes.status).toBe(200);
    const restoredState = restoredRes.json as unknown as SimulatorState;
    expect(restoredState.quality).toBe('fast');
    expect(restoredState.streamConfig).toEqual(qualityStreamConfig('fast'));

    // POST /quality continues to update both quality and streamConfig
    const fullRes = await req('POST', '/quality', { value: 'full' });
    expect(fullRes.status).toBe(200);
    const fullState = fullRes.json as unknown as SimulatorState;
    expect(fullState.quality).toBe('full');
    expect(fullState.streamConfig).toEqual(qualityStreamConfig('full'));
  });

  test('POST /stream-config?id=<target> returns focused device appearance and rotation', async () => {
    const emu = makeDevice({ id: 'emulator-5554', serial: 'emulator-5554' });
    const tcp = makeDevice({
      id: '100.80.85.15:5555',
      serial: '100.80.85.15:5555',
      avdName: null,
      label: 'Pixel 11 Pro (100.80.85.15:5555)',
      kind: 'device',
      transport: 'tcp',
    });
    const service = createSimulatorService({
      token: TOKEN,
      deps: {
        resolveBinaries: () => ({
          sdkRoot: null,
          adb: '/usr/bin/adb',
          emulator: null,
          scrcpyServer: null,
          ffmpeg: null,
        }),
        discoverDevices: async () => [emu, tcp],
        getAppearance: async (s) => (s === '100.80.85.15:5555' ? 'dark' : 'light'),
        getRotation: async (s) => (s === '100.80.85.15:5555' ? 90 : 0),
      },
    });
    cleanups.push(() => service.stop());
    const { req } = await startTestService(service);

    await req('GET', '/state?refresh=1');
    const res = await req('POST', '/stream-config?id=100.80.85.15%3A5555', { maxFps: 60 });
    expect(res.status).toBe(200);
    const state = res.json as unknown as SimulatorState;
    expect(state.active?.id).toBe('100.80.85.15:5555');
    expect(state.appearance).toBe('dark');
    expect(state.rotation).toBe(90);
  });
});
