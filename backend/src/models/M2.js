import { Manager } from './Manager.js';

/**
 * M2 Manager - Highest level manager who has M1s reporting to them
 * Extends Manager base class
 */
export class M2 extends Manager {
  /**
   * @param {number} id - Unique identifier
   * @param {string} name - M2 name
   */
  constructor(id, name) {
    super(id, name);
    this._m1s = [];
  }

  /**
   * Get the management level
   * @override
   * @returns {string}
   */
  getLevel() {
    return 'M2';
  }

  /**
   * Set M1s reporting to this M2
   * @param {M1[]} m1s
   */
  setDirectReports(m1s) {
    this._m1s = m1s || [];
  }

  /**
   * Get M1s reporting to this M2
   * @override
   * @returns {M1[]}
   */
  getDirectReports() {
    return this._m1s;
  }

  /**
   * Calculate completion percentage across all M1s and their CSAs
   * @override
   * @param {M1[]} m1s - Array of M1s reporting to this M2
   * @param {CSA[]} allCSAs - All CSAs in the organization
   * @param {Certification[]} allCerts - All available certifications
   * @returns {number} Average completion percentage (0-100)
   */
  calculateCompletion(m1s, allCSAs, allCerts) {
    if (!m1s || m1s.length === 0) {
      return 0;
    }

    const completionPercentages = m1s.map(m1 => {
      const m1CSAs = allCSAs.filter(csa => csa.m1Id === m1.id);
      return m1.calculateCompletion(m1CSAs, allCerts);
    });

    const totalCompletion = completionPercentages.reduce((sum, pct) => sum + pct, 0);
    return Math.round(totalCompletion / m1s.length);
  }

  /**
   * Get total number of CSAs in this M2's organization
   * @param {CSA[]} allCSAs
   * @returns {number}
   */
  getTotalCSACount(allCSAs) {
    return allCSAs.filter(csa => 
      this._m1s.some(m1 => m1.id === csa.m1Id)
    ).length;
  }

  /**
   * @override
   */
  toJSON() {
    return {
      ...super.toJSON(),
      level: this.getLevel()
    };
  }
}
