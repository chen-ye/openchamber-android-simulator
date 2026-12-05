import { describe, expect, test } from 'bun:test';
import { validateAdbConnectOutput } from '../src/core/adb.ts';
import {
  addSavedTcpTarget,
  canStopOrDisconnectDevice,
  findDeviceMatch,
  missingSavedTcpTargets,
  normalizeTcpAddress,
  parseSavedTcpTargets,
  removeSavedTcpTarget,
} from '../src/shared/devices.ts';
import type { AndroidDevice } from '../src/shared/types.ts';

function dev(overrides: Partial<AndroidDevice>): AndroidDevice {
  return {
    id: 'emulator-5554',
    serial: 'emulator-5554',
    avdName: null,
    label: 'emulator-5554',
    kind: 'emulator',
    state: 'booted',
    model: null,
    apiLevel: '35',
    transport: 'local',
    screenWidth: 1080,
    screenHeight: 2400,
    ...overrides,
  };
}

describe('TCP target and device helpers', () => {
  test('normalizeTcpAddress appends :5555 when port omitted and handles IPv6 brackets', () => {
    expect(normalizeTcpAddress(' 100.71.193.2 ')).toBe('100.71.193.2:5555');
    expect(normalizeTcpAddress('100.71.193.2:5555')).toBe('100.71.193.2:5555');
    expect(normalizeTcpAddress('redroid.local:5556')).toBe('redroid.local:5556');
    expect(normalizeTcpAddress('[::1]')).toBe('[::1]:5555');
    expect(normalizeTcpAddress('[::1]:5558')).toBe('[::1]:5558');
    expect(normalizeTcpAddress('   ')).toBe('');
  });

  test('parse/add/removeSavedTcpTargets normalizes, deduplicates, and removes cleanly', () => {
    expect(parseSavedTcpTargets(['100.71.193.2', '100.71.193.2:5555', '', 42, '10.0.0.5:5556'])).toEqual([
      '100.71.193.2:5555',
      '10.0.0.5:5556',
    ]);

    const added = addSavedTcpTarget(['100.71.193.2:5555'], '10.0.0.8');
    expect(added).toEqual(['100.71.193.2:5555', '10.0.0.8:5555']);
    expect(addSavedTcpTarget(added, '10.0.0.8:5555')).toEqual(added);

    expect(removeSavedTcpTarget(added, '10.0.0.8')).toEqual(['100.71.193.2:5555']);
    expect(removeSavedTcpTarget(added, '100.71.193.2:5555')).toEqual(['10.0.0.8:5555']);
  });

  test('findDeviceMatch matches direct id, serial, avd:<name>, and normalized TCP address', () => {
    const devices: AndroidDevice[] = [
      dev({ id: 'emulator-5554', serial: 'emulator-5554', avdName: 'Pixel_10' }),
      dev({
        id: '100.71.193.2:5555',
        serial: '100.71.193.2:5555',
        kind: 'device',
        transport: 'tcp',
      }),
    ];

    expect(findDeviceMatch(devices, 'emulator-5554')?.id).toBe('emulator-5554');
    expect(findDeviceMatch(devices, 'avd:Pixel_10')?.id).toBe('emulator-5554');
    expect(findDeviceMatch(devices, '100.71.193.2')?.id).toBe('100.71.193.2:5555');
    expect(findDeviceMatch(devices, 'missing')).toBeNull();
  });

  test('missingSavedTcpTargets filters out present devices and ignored disconnected targets', () => {
    const devices: AndroidDevice[] = [
      dev({
        id: '100.71.193.2:5555',
        serial: '100.71.193.2:5555',
        kind: 'device',
        state: 'offline',
        transport: 'tcp',
      }),
    ];

    expect(
      missingSavedTcpTargets(
        ['100.71.193.2:5555', '10.0.0.9:5555', '10.0.0.10:5555'],
        devices,
        new Set(['10.0.0.10']),
      ),
    ).toEqual(['10.0.0.9:5555']);
  });

  test('validateAdbConnectOutput allows hostnames containing error/cannot words while rejecting adb errors', () => {
    expect(validateAdbConnectOutput('connected to error-sim.local:5555\n', '', 0, 'error-sim.local:5555')).toBe(
      'connected to error-sim.local:5555',
    );
    expect(
      validateAdbConnectOutput(
        '* daemon started successfully\nalready connected to cannot-fail.ts.net:5555\n',
        '',
        0,
        'cannot-fail.ts.net:5555',
      ),
    ).toContain('already connected to cannot-fail.ts.net:5555');

    expect(() =>
      validateAdbConnectOutput("bad port number '99999' in '127.0.0.1:99999'\n", '', 0, '127.0.0.1:99999'),
    ).toThrow();
    expect(() =>
      validateAdbConnectOutput("failed to connect to '10.0.0.1:5555': Connection refused\n", '', 0, '10.0.0.1:5555'),
    ).toThrow();
    expect(() =>
      validateAdbConnectOutput("cannot resolve host 'bad'\n", '', 0, 'bad:5555'),
    ).toThrow();
  });

  test('canStopOrDisconnectDevice allows booted/offline emulators and booted/offline/unauthorized TCP devices', () => {
    expect(canStopOrDisconnectDevice(dev({ kind: 'emulator', state: 'booted' }))).toBe(true);
    expect(canStopOrDisconnectDevice(dev({ kind: 'emulator', state: 'offline' }))).toBe(true);
    expect(canStopOrDisconnectDevice(dev({ kind: 'emulator', state: 'booting' }))).toBe(false);
    expect(canStopOrDisconnectDevice(dev({ kind: 'avd', serial: null, state: 'off', transport: 'avd' }))).toBe(false);
    expect(canStopOrDisconnectDevice(dev({ kind: 'device', transport: 'usb', state: 'booted' }))).toBe(false);
    expect(canStopOrDisconnectDevice(dev({ kind: 'device', transport: 'tcp', state: 'booted' }))).toBe(true);
    expect(canStopOrDisconnectDevice(dev({ kind: 'device', transport: 'tcp', state: 'offline' }))).toBe(true);
    expect(canStopOrDisconnectDevice(dev({ kind: 'device', transport: 'tcp', state: 'unauthorized' }))).toBe(true);
    expect(canStopOrDisconnectDevice(dev({ kind: 'device', transport: 'tcp', state: 'booting' }))).toBe(true);
  });
});
