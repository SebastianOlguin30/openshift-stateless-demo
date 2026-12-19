'use strict';

/**
 * Contratos base abstractos del dominio y proveedores de infraestructura.
 *
 * Principios SOLID aplicados:
 * - ISP (Interface Segregation Principle): define contratos pequeños y
 *   cohesivos (`IRuntimeProvider` e `IScoringRule`) para que cada consumidor
 *   dependa solo de los métodos que realmente utiliza.
 * - DIP (Dependency Inversion Principle): los servicios de alto nivel dependen
 *   de estas abstracciones en lugar de implementaciones concretas.
 */

/**
 * Contrato abstracto para proveedores de telemetría del entorno de ejecución.
 *
 * @abstract
 */
class IRuntimeProvider {
  constructor() {
    if (new.target === IRuntimeProvider) {
      throw new Error('IRuntimeProvider is an abstract class and cannot be instantiated directly.');
    }
  }

  /**
   * Obtiene una instantánea actual del sistema y del proceso en ejecución.
   *
   * @returns {{ hostname: string, platform: string, uptimeSeconds: number, memoryRssMb: number, timestamp: string }}
   */
  getSystemSnapshot() {
    throw new Error('Method "getSystemSnapshot()" must be implemented by a subclass of IRuntimeProvider.');
  }
}

/**
 * Contrato abstracto para reglas de evaluación de madurez Cloud-Native.
 *
 * @abstract
 */
class IScoringRule {
  constructor() {
    if (new.target === IScoringRule) {
      throw new Error('IScoringRule is an abstract class and cannot be instantiated directly.');
    }
  }

  /**
   * Devuelve el nombre descriptivo de la regla.
   *
   * @returns {string}
   */
  getName() {
    throw new Error('Method "getName()" must be implemented by a subclass of IScoringRule.');
  }

  /**
   * Evalúa la entrada validada y retorna puntaje y recomendación asociada.
   *
   * @param {object} input Entrada validada del evaluador de madurez.
   * @returns {{ rule: string, points: number, maxPoints: number, recommendation: string }}
   */
  evaluate(input) {
    throw new Error('Method "evaluate(input)" must be implemented by a subclass of IScoringRule.');
  }
}

module.exports = {
  IRuntimeProvider,
  IScoringRule
};
