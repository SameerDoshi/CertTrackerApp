import { Person } from './Person.js';

/**
 * Abstract base class for managers (M1 and M2)
 */
export class Manager extends Person {
  /**
   * @param {number} id - Unique identifier
   * @param {string} name - Manager's name
   */
  constructor(id, name) {
    super(id, name);
    if (new.target === Manager) {
      throw new TypeError('Cannot construct Manager instances directly');
    }
  }

  /**
   * Calculate completion percentage for this manager's organization
   * Must be implemented by subclasses
   * @abstract
   * @returns {number} Percentage (0-100)
   */
  calculateCompletion() {
    throw new Error('calculateCompletion() must be implemented by subclass');
  }

  /**
   * Get the level of this manager in the hierarchy
   * @abstract
   * @returns {string}
   */
  getLevel() {
    throw new Error('getLevel() must be implemented by subclass');
  }

  /**
   * Get all direct reports
   * @abstract
   * @returns {Person[]}
   */
  getDirectReports() {
    throw new Error('getDirectReports() must be implemented by subclass');
  }

  /**
   * Get count of all people in this manager's organization
   * @param {Person[]} allReports - All people to count
   * @returns {number}
   */
  getOrganizationSize(allReports) {
    return allReports.length;
  }
}
