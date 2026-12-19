'use strict';

const os = require('node:os');
const { IRuntimeProvider } = require('../interfaces/contracts');

/**
 * Proveedor concreto de telemetría basado en los módulos nativos `os` y `process`.
 *
 * Principios SOLID aplicados:
 * - SRP (Single Responsibility Principle): encapsula exclusivamente la lectura
 *   de métricas del sistema operativo y del proceso Node.js.
 * - LSP (Liskov Substitution Principle): cumple estrictamente el contrato de
 *   `IRuntimeProvider` y puede sustituirse por cualquier implementación alterna
 *   (por ejemplo, un FakeRuntimeProvider en pruebas unitarias).
 */
class OsRuntimeProvider extends IRuntimeProvider {
  /**
   * Obtiene datos reales del Pod/contenedor y del proceso Node.js actual.
   *
   * @returns {{ hostname: string, platform: string, uptimeSeconds: number, memoryRssMb: number, timestamp: string }}
   */
  getSystemSnapshot() {
    const memoryUsage = process.memoryUsage();
    const memoryRssMb = Number((memoryUsage.rss / (1024 * 1024)).toFixed(2));

    return {
      hostname: os.hostname(),
      platform: os.platform(),
      uptimeSeconds: Math.floor(process.uptime()),
      memoryRssMb,
      timestamp: new Date().toISOString()
    };
  }
}

module.exports = {
  OsRuntimeProvider
};
