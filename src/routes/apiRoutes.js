'use strict';

const express = require('express');

/**
 * Definición de rutas REST de la API v1.
 *
 * Principio SOLID aplicado:
 * - SRP (Single Responsibility Principle): únicamente asocia verbos y rutas HTTP
 *   con los métodos correspondientes del controlador inyectado.
 */

/**
 * Crea el enrutador de Express para `/api/v1`.
 *
 * @param {import('../controllers/apiController').ApiController} apiController
 * @returns {import('express').Router}
 */
function createApiRoutes(apiController) {
  const router = express.Router();

  router.get('/health', apiController.getHealth);
  router.get('/runtime-info', apiController.getRuntimeInfo);
  router.post('/readiness-score', apiController.postReadinessScore);

  return router;
}

module.exports = {
  createApiRoutes
};
