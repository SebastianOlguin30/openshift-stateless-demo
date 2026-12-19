'use strict';

const { IScoringRule } = require('../interfaces/contracts');

/**
 * Reglas concretas de puntuación de madurez Cloud-Native.
 *
 * Principios SOLID aplicados:
 * - OCP (Open/Closed Principle): cada criterio se encapsula en su propia clase
 *   que extiende `IScoringRule`. Se pueden incorporar nuevos criterios sin
 *   modificar las reglas existentes ni `AssessmentService`.
 * - LSP (Liskov Substitution Principle): todas las reglas respetan el mismo
 *   contrato `{ rule, points, maxPoints, recommendation }` y son intercambiables.
 */

/**
 * Evalúa el grado de adopción de contenedores.
 */
class ContainerizationRule extends IScoringRule {
  getName() {
    return 'Containerización';
  }

  evaluate(input) {
    const maxPoints = 25;
    if (input.usesContainers) {
      return {
        rule: this.getName(),
        points: maxPoints,
        maxPoints,
        recommendation:
          'Estandariza tus imágenes sobre Red Hat UBI y políticas non-root (SCC) en OpenShift para reforzar la seguridad empresarial.'
      };
    }

    return {
      rule: this.getName(),
      points: 0,
      maxPoints,
      recommendation:
        'Adopta Red Hat OpenShift Source-to-Image (S2I) para empaquetar aplicaciones heredadas en contenedores inmutables sin escribir Dockerfiles complejos.'
    };
  }
}

/**
 * Evalúa la automatización de despliegues CI/CD y GitOps.
 */
class AutomationRule extends IScoringRule {
  getName() {
    return 'Automatización CI/CD y DevSecOps';
  }

  evaluate(input) {
    const maxPoints = 25;
    if (input.automatedDeploy) {
      return {
        rule: this.getName(),
        points: maxPoints,
        maxPoints,
        recommendation:
          'Consolida tu entrega continua con OpenShift Pipelines (Tekton) y OpenShift GitOps (Argo CD) para trazabilidad declarativa multi-clúster.'
      };
    }

    return {
      rule: this.getName(),
      points: 0,
      maxPoints,
      recommendation:
        'Implementa flujos DevSecOps integrados con OpenShift Pipelines para automatizar compilaciones, escaneo de vulnerabilidades y despliegues sin tiempo de inactividad.'
    };
  }
}

/**
 * Evalúa la agilidad de aprovisionamiento de entornos e infraestructura.
 */
class ProvisioningAgilityRule extends IScoringRule {
  getName() {
    return 'Agilidad de Aprovisionamiento';
  }

  evaluate(input) {
    const maxPoints = 25;
    const days = input.provisioningDays;

    if (days <= 1) {
      return {
        rule: this.getName(),
        points: 25,
        maxPoints,
        recommendation:
          'Excelente velocidad de aprovisionamiento: aprovecha Operadores certificados en OperatorHub para automatizar también operaciones Day-2 y actualizaciones.'
      };
    }

    if (days <= 7) {
      return {
        rule: this.getName(),
        points: 15,
        maxPoints,
        recommendation:
          'Reduce el aprovisionamiento a minutos mediante plantillas de autoservicio para desarrolladores y Operadores Kubernetes en OpenShift.'
      };
    }

    if (days <= 30) {
      return {
        rule: this.getName(),
        points: 8,
        maxPoints,
        recommendation:
          'El aprovisionamiento toma varias semanas: estandariza entornos híbridos con Red Hat OpenShift para habilitar clústeres y namespaces bajo demanda.'
      };
    }

    return {
      rule: this.getName(),
      points: 0,
      maxPoints,
      recommendation:
        'Elimina los cuellos de botella de infraestructura (>30 días) migrando a una plataforma de nube híbrida automatizada con Red Hat OpenShift.'
    };
  }
}

/**
 * Evalúa la observabilidad, monitoreo y sondas de salud de las aplicaciones.
 */
class ObservabilityRule extends IScoringRule {
  getName() {
    return 'Observabilidad y Monitoreo';
  }

  evaluate(input) {
    const maxPoints = 25;
    if (input.hasMonitoring) {
      return {
        rule: this.getName(),
        points: maxPoints,
        maxPoints,
        recommendation:
          'Integra tus métricas existentes con el stack nativo de OpenShift Monitoring (Prometheus/Alertmanager) y escalado automático HPA.'
      };
    }

    return {
      rule: this.getName(),
      points: 0,
      maxPoints,
      recommendation:
        'Habilita observabilidad nativa de OpenShift junto con sondas Liveness/Readiness para lograr auto-recuperación de cargas stateless.'
    };
  }
}

module.exports = {
  ContainerizationRule,
  AutomationRule,
  ProvisioningAgilityRule,
  ObservabilityRule
};
