'use strict';

const { IRuntimeProvider } = require('../interfaces/contracts');

/**
 * Servicio de telemetría y salud del contenedor.
 *
 * Principios SOLID aplicados:
 * - DIP (Dependency Inversion Principle): recibe `runtimeProvider` (abstracción
 *   `IRuntimeProvider`) y `config` por inyección en el constructor, evitando
 *   acoplarse directamente al sistema operativo.
 * - SRP (Single Responsibility Principle): transforma la instantánea de runtime
 *   en respuestas de telemetría y sondas de salud (Liveness/Readiness).
 */
class TelemetryService {
  /**
   * @param {IRuntimeProvider} runtimeProvider Proveedor que implementa IRuntimeProvider.
   * @param {{ appVersion: string, nodeEnv: string, appName?: string }} config Configuración de la app.
   */
  constructor(runtimeProvider, config) {
    if (!(runtimeProvider instanceof IRuntimeProvider)) {
      throw new TypeError('runtimeProvider must be an instance of IRuntimeProvider.');
    }
    if (!config || typeof config.appVersion !== 'string') {
      throw new TypeError('config with a valid appVersion is required.');
    }

    this.runtimeProvider = runtimeProvider;
    this.config = config;
  }

  /**
   * Retorna la información completa de ejecución del contenedor y versión.
   *
   * @returns {object} Estado del contenedor, versión, indicador stateless y datos del Pod.
   */
  getRuntimeInfo() {
    const snapshot = this.runtimeProvider.getSystemSnapshot();

    return {
      status: 'UP',
      application: this.config.appName || 'openshift-stateless-demo',
      version: this.config.appVersion,
      environment: this.config.nodeEnv || 'development',
      stateless: true,
      architecture: 'stateless',
      platformName: 'Red Hat OpenShift Container Platform',
      pod: snapshot.hostname,
      hostname: snapshot.hostname,
      platform: snapshot.platform,
      uptimeSeconds: snapshot.uptimeSeconds,
      memoryRssMb: snapshot.memoryRssMb,
      timestamp: snapshot.timestamp
    };
  }

  /**
   * Retorna el estado ligero para sondas Liveness y Readiness de OpenShift.
   *
   * @returns {{ status: string, timestamp: string, pod: string }}
   */
  getHealthStatus() {
    const snapshot = this.runtimeProvider.getSystemSnapshot();

    return {
      status: 'UP',
      timestamp: snapshot.timestamp,
      pod: snapshot.hostname
    };
  }
}

module.exports = {
  TelemetryService
};
