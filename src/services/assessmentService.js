'use strict';

const { IScoringRule } = require('../interfaces/contracts');
const { validateAssessmentInput } = require('../domain/assessmentModels');

/**
 * Servicio orquestador del Evaluador de Madurez Cloud-Native.
 *
 * Principios SOLID aplicados:
 * - OCP (Open/Closed Principle): abierto a extensión aceptando cualquier conjunto
 *   de reglas que implementen `IScoringRule`, y cerrado a modificación porque el
 *   cálculo del puntaje y el nivel no cambian al añadir nuevas reglas.
 * - DIP (Dependency Inversion Principle): depende exclusivamente de la abstracción
 *   `IScoringRule` inyectada por constructor.
 */
class AssessmentService {
  /**
   * @param {IScoringRule[]} rules Arreglo de reglas que heredan de IScoringRule.
   */
  constructor(rules) {
    if (!Array.isArray(rules) || rules.length === 0) {
      throw new TypeError('AssessmentService requires a non-empty array of IScoringRule instances.');
    }

    for (const rule of rules) {
      if (!(rule instanceof IScoringRule)) {
        throw new TypeError('Every rule passed to AssessmentService must extend IScoringRule.');
      }
    }

    this.rules = rules;
  }

  /**
   * Evalúa los criterios de madurez Cloud-Native y genera recomendaciones para OpenShift.
   *
   * @param {object} rawInput Entrada enviada por el cliente.
   * @returns {{
   *   score: number,
   *   rawScore: number,
   *   maxScore: number,
   *   level: 'Inicial' | 'Intermedio' | 'Avanzado',
   *   input: object,
   *   breakdown: Array<{ rule: string, points: number, maxPoints: number, recommendation: string }>,
   *   recommendations: string[],
   *   evaluatedAt: string
   * }}
   */
  evaluate(rawInput) {
    const validatedInput = validateAssessmentInput(rawInput);

    const breakdown = this.rules.map((rule) => rule.evaluate(validatedInput));

    const rawScore = breakdown.reduce((acc, item) => acc + item.points, 0);
    const maxScore = breakdown.reduce((acc, item) => acc + item.maxPoints, 0);
    const normalizedScore = maxScore > 0 ? Math.round((rawScore / maxScore) * 100) : 0;
    const score = Math.max(0, Math.min(100, normalizedScore));

    const level = this.resolveMaturityLevel(score);

    const recommendations = breakdown.map((item) => item.recommendation);
    if (validatedInput.needsOfflineDemo) {
      recommendations.push(
        'Requerimiento de entorno desconectado/air-gapped detectado: utiliza OpenShift Mirror Registry y artefactos autocontenidos sin dependencias externas.'
      );
    }

    return {
      score,
      rawScore,
      maxScore,
      level,
      input: validatedInput,
      breakdown,
      recommendations,
      evaluatedAt: new Date().toISOString()
    };
  }

  /**
   * Asigna el nivel de madurez Cloud-Native en base al puntaje (0 a 100).
   *
   * @param {number} score Puntaje normalizado entre 0 y 100.
   * @returns {'Inicial' | 'Intermedio' | 'Avanzado'}
   */
  resolveMaturityLevel(score) {
    if (score >= 75) {
      return 'Avanzado';
    }
    if (score >= 40) {
      return 'Intermedio';
    }
    return 'Inicial';
  }
}

module.exports = {
  AssessmentService
};
