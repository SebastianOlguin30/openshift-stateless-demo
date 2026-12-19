'use strict';

/**
 * Modelos y validación del dominio para el Evaluador de Madurez Cloud-Native.
 *
 * Principio SOLID aplicado:
 * - SRP (Single Responsibility Principle): centraliza exclusivamente las reglas
 *   de validación estructural y de tipos de la entrada del dominio, manteniendo
 *   limpios tanto el controlador HTTP como los servicios de puntuación.
 */

/**
 * Error controlado de dominio para entradas inválidas.
 */
class ValidationError extends Error {
  /**
   * @param {string} message Resumen del error de validación.
   * @param {string[]} [details=[]] Lista detallada de campos inválidos.
   */
  constructor(message, details = []) {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = 400;
    this.details = details;
  }
}

/**
 * Valida y normaliza el payload de entrada del Evaluador de Madurez Cloud-Native.
 *
 * @param {unknown} payload Objeto recibido para evaluación.
 * @returns {{
 *   usesContainers: boolean,
 *   automatedDeploy: boolean,
 *   provisioningDays: number,
 *   needsOfflineDemo: boolean,
 *   hasMonitoring: boolean
 * }}
 * @throws {ValidationError} Si faltan campos requeridos o tienen tipos inválidos.
 */
function validateAssessmentInput(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new ValidationError('El cuerpo de la solicitud debe ser un objeto JSON válido.', [
      'payload debe ser un objeto con los criterios de evaluación.'
    ]);
  }

  const errors = [];
  const booleanFields = [
    'usesContainers',
    'automatedDeploy',
    'needsOfflineDemo',
    'hasMonitoring'
  ];

  for (const field of booleanFields) {
    if (typeof payload[field] !== 'boolean') {
      errors.push(`El campo "${field}" es obligatorio y debe ser de tipo boolean.`);
    }
  }

  if (
    typeof payload.provisioningDays !== 'number' ||
    !Number.isFinite(payload.provisioningDays) ||
    payload.provisioningDays < 0
  ) {
    errors.push(
      'El campo "provisioningDays" es obligatorio y debe ser un número finito mayor o igual a 0.'
    );
  }

  if (errors.length > 0) {
    throw new ValidationError('Datos de entrada inválidos para la evaluación de madurez Cloud-Native.', errors);
  }

  return Object.freeze({
    usesContainers: payload.usesContainers,
    automatedDeploy: payload.automatedDeploy,
    provisioningDays: payload.provisioningDays,
    needsOfflineDemo: payload.needsOfflineDemo,
    hasMonitoring: payload.hasMonitoring
  });
}

module.exports = {
  ValidationError,
  validateAssessmentInput
};
