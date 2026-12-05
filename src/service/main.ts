import { createServiceHost } from '@openchamber/sdk';
import { createSimulatorService } from './server.ts';
import { clearServiceDiscovery, writeServiceDiscovery } from './state-file.ts';

const port = Number(process.env.OPENCHAMBER_SERVICE_PORT ?? '0');
const token = process.env.OPENCHAMBER_SERVICE_TOKEN ?? '';
const host = createServiceHost({ env: process.env });

const service = createSimulatorService({ token, host });

// Keep device list & agent instructions fresh in background
const pollTimer = setInterval(() => {
  void service.refreshDevices(false);
}, 8000);
pollTimer.unref();

const cleanup = async () => {
  clearInterval(pollTimer);
  clearServiceDiscovery(process.pid);
  await service.stop();
};

process.on('SIGTERM', () => {
  void cleanup().finally(() => process.exit(0));
});
process.on('SIGINT', () => {
  void cleanup().finally(() => process.exit(0));
});

service.server.listen(port, '127.0.0.1', () => {
  const addr = service.server.address();
  const actualPort = typeof addr === 'object' && addr ? addr.port : port;
  if (actualPort > 0 && token) {
    writeServiceDiscovery({
      port: actualPort,
      token,
      pid: process.pid,
      startedAt: Date.now(),
    });
  }
  void service.refreshDevices(true);
});
