'use strict';

const { createApp } = require('./app');
const { appConfig } = require('./config/appConfig');

/**
 * Punto de entrada HTTP del servidor Node.js compatible con Red Hat OpenShift S2I.
 *
 * Principio SOLID aplicado:
 * - SRP (Single Responsibility Principle): únicamente gestiona el arranque del
 *   servidor HTTP en `0.0.0.0:PORT` y el apagado elegante ante señales del Pod.
 */

const app = createApp();

const server = app.listen(appConfig.port, appConfig.host, () => {
  console.log(
    `[openshift-stateless-demo] v${appConfig.appVersion} escuchando en http://${appConfig.host}:${appConfig.port} (NODE_ENV=${appConfig.nodeEnv})`
  );
});

function shutdown(signal) {
  console.log(`[openshift-stateless-demo] Recibida señal ${signal}, cerrando servidor...`);
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

module.exports = {
  server
};
