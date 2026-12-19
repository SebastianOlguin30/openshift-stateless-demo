'use strict';

const path = require('node:path');
const express = require('express');

const { appConfig } = require('./config/appConfig');
const { OsRuntimeProvider } = require('./providers/osRuntimeProvider');
const { TelemetryService } = require('./services/telemetryService');
const {
  ContainerizationRule,
  AutomationRule,
  ProvisioningAgilityRule,
  ObservabilityRule
} = require('./services/scoringRules');
const { AssessmentService } = require('./services/assessmentService');
const { ApiController } = require('./controllers/apiController');
const { createApiRoutes } = require('./routes/apiRoutes');

/**
 * Composition Root de la aplicación Express.
 *
 * Principio SOLID aplicado:
 * - DIP (Dependency Inversion Principle): concentra en un único punto el
 *   ensamblaje e inyección de dependencias concretas (providers, reglas,
 *   servicios y controladores) para mantener el resto del código desacoplado.
 */

/**
 * Crea y configura una instancia lista para usar de la aplicación Express.
 *
 * @param {object} [overrides] Dependencias opcionales para pruebas o personalización.
 * @returns {import('express').Express}
 */
function createApp(overrides = {}) {
  const config = overrides.config || appConfig;
  const runtimeProvider = overrides.runtimeProvider || new OsRuntimeProvider();

  const scoringRules = overrides.scoringRules || [
    new ContainerizationRule(),
    new AutomationRule(),
    new ProvisioningAgilityRule(),
    new ObservabilityRule()
  ];

  const telemetryService =
    overrides.telemetryService || new TelemetryService(runtimeProvider, config);
  const assessmentService =
    overrides.assessmentService || new AssessmentService(scoringRules);
  const apiController =
    overrides.apiController || new ApiController(telemetryService, assessmentService);

  const app = express();

  app.disable('x-powered-by');
  app.use(express.json());

  // Manejo controlado de JSON malformado en solicitudes entrantes
  app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'El cuerpo de la solicitud contiene JSON inválido.',
        details: [err.message]
      });
    }
    return next(err);
  });

  // Archivos estáticos del frontend corporativo Red Hat
  const publicDir = path.join(__dirname, '..', 'public');
  app.use(express.static(publicDir));

  // Montaje de rutas REST v1
  app.use('/api/v1', createApiRoutes(apiController));

  return app;
}

module.exports = {
  createApp
};
