'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { IScoringRule } = require('../src/interfaces/contracts');
const { ValidationError } = require('../src/domain/assessmentModels');
const {
  ContainerizationRule,
  AutomationRule,
  ProvisioningAgilityRule,
  ObservabilityRule
} = require('../src/services/scoringRules');
const { AssessmentService } = require('../src/services/assessmentService');

/**
 * Regla personalizada de prueba para demostrar extensibilidad sin modificar AssessmentService.
 *
 * Principio SOLID demostrado:
 * - OCP (Open/Closed Principle): nueva regla que hereda de `IScoringRule` y se
 *   inyecta en `AssessmentService` sin editar una sola línea del servicio.
 */
class DisconnectedReadinessBonusRule extends IScoringRule {
  getName() {
    return 'Preparación Air-Gapped';
  }

  evaluate(input) {
    const maxPoints = 20;
    const points = input.needsOfflineDemo ? 20 : 10;
    return {
      rule: this.getName(),
      points,
      maxPoints,
      recommendation: 'Utilizar catálogo de Operadores espejado en registro interno.'
    };
  }
}

describe('AssessmentService (OCP, DIP & SRP)', () => {
  const createDefaultService = () =>
    new AssessmentService([
      new ContainerizationRule(),
      new AutomationRule(),
      new ProvisioningAgilityRule(),
      new ObservabilityRule()
    ]);

  it('calcula puntaje máximo (100) y nivel Avanzado cuando todos los criterios son óptimos', () => {
    const service = createDefaultService();

    const result = service.evaluate({
      usesContainers: true,
      automatedDeploy: true,
      provisioningDays: 1,
      needsOfflineDemo: false,
      hasMonitoring: true
    });

    assert.equal(result.score, 100);
    assert.equal(result.rawScore, 100);
    assert.equal(result.maxScore, 100);
    assert.equal(result.level, 'Avanzado');
    assert.equal(result.breakdown.length, 4);
    assert.equal(result.recommendations.length, 4);
  });

  it('calcula puntaje mínimo (0) y nivel Inicial cuando ningún criterio se cumple', () => {
    const service = createDefaultService();

    const result = service.evaluate({
      usesContainers: false,
      automatedDeploy: false,
      provisioningDays: 45,
      needsOfflineDemo: true,
      hasMonitoring: false
    });

    assert.equal(result.score, 0);
    assert.equal(result.rawScore, 0);
    assert.equal(result.maxScore, 100);
    assert.equal(result.level, 'Inicial');
    assert.equal(result.breakdown.length, 4);
    // 4 recomendaciones de reglas + 1 recomendación contextual por needsOfflineDemo=true
    assert.equal(result.recommendations.length, 5);
    assert.ok(
      result.recommendations.some((rec) => rec.includes('air-gapped')),
      'Debe incluir recomendación para entorno desconectado/air-gapped'
    );
  });

  it('asigna nivel Intermedio para una combinación parcial de prácticas Cloud-Native', () => {
    const service = createDefaultService();

    const result = service.evaluate({
      usesContainers: true,
      automatedDeploy: false,
      provisioningDays: 5,
      needsOfflineDemo: false,
      hasMonitoring: true
    });

    // 25 (contenedores) + 0 (automatización) + 15 (provisioningDays <= 7) + 25 (monitoreo) = 65
    assert.equal(result.score, 65);
    assert.equal(result.level, 'Intermedio');
  });

  it('lanza ValidationError cuando faltan campos o tienen tipos inválidos', () => {
    const service = createDefaultService();

    assert.throws(
      () => service.evaluate(null),
      (err) => err instanceof ValidationError && err.statusCode === 400
    );

    assert.throws(
      () =>
        service.evaluate({
          usesContainers: 'yes',
          automatedDeploy: true,
          provisioningDays: -3,
          needsOfflineDemo: false
        }),
      (err) => {
        assert.ok(err instanceof ValidationError);
        assert.equal(err.statusCode, 400);
        assert.ok(err.details.length >= 3);
        return true;
      }
    );
  });

  it('permite extender el motor inyectando una regla nueva personalizada sin modificar AssessmentService (OCP)', () => {
    const extendedService = new AssessmentService([
      new ContainerizationRule(),
      new AutomationRule(),
      new ProvisioningAgilityRule(),
      new ObservabilityRule(),
      new DisconnectedReadinessBonusRule()
    ]);

    const result = extendedService.evaluate({
      usesContainers: true,
      automatedDeploy: true,
      provisioningDays: 1,
      needsOfflineDemo: true,
      hasMonitoring: true
    });

    assert.equal(result.breakdown.length, 5);
    assert.equal(result.rawScore, 120);
    assert.equal(result.maxScore, 120);
    assert.equal(result.score, 100);
    assert.equal(result.level, 'Avanzado');
    assert.ok(
      result.breakdown.some((item) => item.rule === 'Preparación Air-Gapped' && item.points === 20),
      'La nueva regla personalizada debe aparecer en el desglose'
    );
  });
});
