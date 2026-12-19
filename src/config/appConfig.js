'use strict';

/**
 * Configuración centralizada de la aplicación.
 *
 * Principio SOLID aplicado:
 * - SRP (Single Responsibility Principle): este módulo tiene como única
 *   responsabilidad leer, normalizar y exponer la configuración de entorno
 *   (puerto, versión y entorno de ejecución) desacoplada del resto de capas.
 */

/**
 * Construye una configuración inmutable a partir de variables de entorno.
 *
 * @param {NodeJS.ProcessEnv} [env=process.env] Variables de entorno de origen.
 * @returns {{ port: number, host: string, appVersion: string, nodeEnv: string, appName: string }}
 */
function loadConfig(env = process.env) {
  const parsedPort = Number.parseInt(env.PORT, 10);
  const port = Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 8080;

  return Object.freeze({
    port,
    host: '0.0.0.0',
    appVersion: env.APP_VERSION || '2.0.0',
    nodeEnv: env.NODE_ENV || 'development',
    appName: 'openshift-stateless-demo'
  });
}

const appConfig = loadConfig();

module.exports = {
  appConfig,
  loadConfig
};
