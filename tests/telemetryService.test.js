'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { IRuntimeProvider } = require('../src/interfaces/contracts');
const { TelemetryService } = require('../src/services/telemetryService');

/**
 * Doble de prueba (Fake) que hereda de IRuntimeProvider.
 *
 * Principios SOLID demostrados:
 * - LSP (Liskov Substitution Principle): sustituye a OsRuntimeProvider sin
 *   alterar el comportamiento esperado de TelemetryService.
 * - DIP (Dependency Inversion Principle): permite probar TelemetryService en
 *   completo aislamiento del sistema operativo real.
 */
class FakeRuntimeProvider extends IRuntimeProvider {
  constructor(snapshot) {
    super();
    this.snapshot = snapshot;
  }

  getSystemSnapshot() {
    return this.snapshot;
  }
}

describe('TelemetryService (DIP & LSP)', () => {
  const fixedSnapshot = {
    hostname: 'openshift-stateless-demo-7b9c4d-xk2p9',
    platform: 'linux',
    uptimeSeconds: 1842,
    memoryRssMb: 42.75,
    timestamp: '2026-12-19T18:00:00.000Z'
  };

  const fakeConfig = {
    appName: 'openshift-stateless-demo',
    appVersion: '2.0.0',
    nodeEnv: 'production'
  };

  it('retorna la información de runtime completa incluyendo versión, estado y bandera stateless', () => {
    const provider = new FakeRuntimeProvider(fixedSnapshot);
    const service = new TelemetryService(provider, fakeConfig);

    const info = service.getRuntimeInfo();

    assert.equal(info.status, 'UP');
    assert.equal(info.version, '2.0.0');
    assert.equal(info.environment, 'production');
    assert.equal(info.stateless, true);
    assert.equal(info.architecture, 'stateless');
    assert.equal(info.pod, fixedSnapshot.hostname);
    assert.equal(info.hostname, fixedSnapshot.hostname);
    assert.equal(info.platform, 'linux');
    assert.equal(info.uptimeSeconds, 1842);
    assert.equal(info.memoryRssMb, 42.75);
    assert.equal(info.timestamp, fixedSnapshot.timestamp);
  });

  it('retorna el estado de salud para Liveness/Readiness probes con status UP, timestamp y pod', () => {
    const provider = new FakeRuntimeProvider(fixedSnapshot);
    const service = new TelemetryService(provider, fakeConfig);

    const health = service.getHealthStatus();

    assert.deepEqual(health, {
      status: 'UP',
      timestamp: '2026-12-19T18:00:00.000Z',
      pod: 'openshift-stateless-demo-7b9c4d-xk2p9'
    });
  });

  it('lanza error si se intenta inyectar un proveedor que no hereda de IRuntimeProvider', () => {
    assert.throws(
      () => new TelemetryService({ getSystemSnapshot: () => fixedSnapshot }, fakeConfig),
      TypeError
    );
  });

  it('impide instanciar directamente la clase abstracta IRuntimeProvider', () => {
    assert.throws(() => new IRuntimeProvider(), /abstract class/);
  });
});
