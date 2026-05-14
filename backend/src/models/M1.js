import { Manager } from './Manager.js';

/**
 * M1 Manager - Mid-level manager who has CSAs reporting to them
 * Reports to an M2
 * Extends Manager base class
 */
export class M1 extends Manager {
  /**
   * @param {number} id - Unique identifier
   * @param {string} name - M1 name
   * @param {number} m2Id - ID of the M2 this M1 reports to
   */
  constructor(id, name, m2Id) {
    super(id, name);
    this.m2Id = m2Id;
    this._csas = [];
  }

  /**
   * Get the management level
   * @override
   * @returns {string}
   */
  getLevel() {
    return 'M1';
  }

  /**
   * Get the M2 this M1 reports to
   * @returns {number}
   */
  getManagerId() {
    return this.m2Id;
  }

  /**
   * Set CSAs reporting to this M1
   * @param {CSA[]} csas
   */
  setDirectReports(csas) {
    this._csas = csas || [];
  }

  /**
   * Get CSAs reporting to this M1
   * @override
   * @returns {CSA[]}
   */
  getDirectReports() {
    return this._csas;
  }

  /**
   * Calculate completion percentage across all CSAs reporting to this M1
   * @override
   * @param {CSA[]} csas - Array of CSAs reporting to this M1
   * @param {Certification[]} allCerts - All available certifications
   * @returns {number} Average completion percentage (0-100)
   */
  calculateCompletion(csas, allCerts) {
    if (!csas || csas.length === 0) {
      return 0;
    }

    const completionPercentages = csas.map(csa => {
      const applicableCerts = allCerts.filter(cert => cert.appliesTo(csa.qualifier));
      return csa.calculateCompletion(applicableCerts);
    });

    const totalCompletion = completionPercentages.reduce((sum, pct) => sum + pct, 0);
    return Math.round(totalCompletion / csas.length);
  }

  /**
   * Get count of CSAs by qualifier
   * @param {string} qualifier
   * @returns {number}
   */
  getCSACountByQualifier(qualifier) {
    return this._csas.filter(csa => csa.qualifier === qualifier).length;
  }

  /**
   * @override
   */
  toJSON() {
    return {
      ...super.toJSON(),
      m2Id: this.m2Id,
      level: this.getLevel()
    };
  }
}
