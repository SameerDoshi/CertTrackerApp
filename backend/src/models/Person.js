/**
 * Base class for all people in the organization
 */
export class Person {
  /**
   * @param {number} id - Unique identifier
   * @param {string} name - Person's name
   */
  constructor(id, name) {
    if (new.target === Person) {
      throw new TypeError('Cannot construct Person instances directly');
    }
    this.id = id;
    this.name = name;
  }

  /**
   * Get basic person information
   * @returns {object}
   */
  toJSON() {
    return {
      id: this.id,
      name: this.name
    };
  }

  /**
   * String representation
   * @returns {string}
   */
  toString() {
    return `${this.constructor.name}: ${this.name} (ID: ${this.id})`;
  }

  /**
   * Validate person data
   * @returns {boolean}
   */
  isValid() {
    return this.id > 0 && this.name && this.name.length > 0;
  }
}
