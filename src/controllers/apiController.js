'use strict';

const { ValidationError } = require('../domain/assessmentModels');

/**
 * Controlador HTTP para los endpoints REST bajo `/api/v1`.
 *
 * Principios SOLID aplicados:
 * - SRP (Single Responsibility Principle): traduce solicitudes y respuestas HTTP
 *   (códigos de estado y payloads JSON) delegando toda la lógica de negocio a
 *   los servicios inyectados.
 * - DIP (Dependency Inversion Principle): recibe `telemetryService` y
 *   `assessmentService` por constructor en lugar de instanciarlos internamente.
 */
class ApiController {
  /**
   * @param {import('../services/telemetryService').TelemetryService} telemetryService
   * @param {import('../services/assessmentService').AssessmentService} assessmentService
   */
  constructor(telemetryService, assessmentService) {
    if (!telemetryService || !assessmentService) {
      throw new TypeError('ApiController requires telemetryService and assessmentService.');
    }

    this.telemetryService = telemetryService;
    this.assessmentService = assessmentService;

    this.getHealth = this.getHealth.bind(this);
    this.getRuntimeInfo = this.getRuntimeInfo.bind(this);
    this.postReadinessScore = this.postReadinessScore.bind(this);
  }

  /**
   * GET /api/v1/health — Sonda de salud (Liveness/Readiness) para OpenShift.
   *
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  getHealth(req, res) {
    const health = this.telemetryService.getHealthStatus();
    return res.status(200).json(health);
  }

  /**
   * GET /api/v1/runtime-info — Telemetría real del Pod y del proceso Node.js.
   *
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  getRuntimeInfo(req, res) {
    const runtimeInfo = this.telemetryService.getRuntimeInfo();
    return res.status(200).json(runtimeInfo);
  }

  /**
   * POST /api/v1/readiness-score — Evalúa madurez Cloud-Native y recomendaciones.
   *
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  postReadinessScore(req, res) {
    try {
      const result = this.assessmentService.evaluate(req.body);
      return res.status(200).json(result);
    } catch (error) {
      if (error instanceof ValidationError) {
        return res.status(error.statusCode || 400).json({
          error: error.name,
          message: error.message,
          details: error.details
        });
      }

      return res.status(500).json({
        error: 'InternalServerError',
        message: 'Error inesperado al evaluar la madurez Cloud-Native.'
      });
    }
  }
}

module.exports = {
  ApiController
};
