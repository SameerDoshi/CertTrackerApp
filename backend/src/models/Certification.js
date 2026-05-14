/**
 * Represents a certification that CSAs can complete
 */
export class Certification {
  /**
   * @param {number} id - Unique identifier
   * @param {string} code - Certification code (e.g., 'AI-900')
   * @param {string} name - Full certification name
   * @param {string[]} qualifiers - Array of Qualifier values this cert applies to (empty array = all)
   */
  constructor(id, code, name, qualifiers = []) {
    this.id = id;
    this.code = code;
    this.name = name;
    this.qualifiers = qualifiers; // Empty array means shared across all qualifiers
  }

  /**
   * Check if this certification applies to a specific qualifier
   * @param {string} qualifier - Qualifier to check
   * @returns {boolean}
   */
  appliesTo(qualifier) {
    // If qualifiers array is empty, cert applies to all qualifiers
    if (this.qualifiers.length === 0) {
      return true;
    }
    return this.qualifiers.includes(qualifier);
  }

  /**
   * Check if this is a shared certification (applies to all qualifiers)
   * @returns {boolean}
   */
  isShared() {
    return this.qualifiers.length === 0;
  }

  toJSON() {
    return {
      id: this.id,
      code: this.code,
      name: this.name,
      qualifiers: this.qualifiers,
      isShared: this.isShared()
    };
  }
}
