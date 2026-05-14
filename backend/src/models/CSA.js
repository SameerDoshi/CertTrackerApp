import { Person } from './Person.js';

/**
 * CSA (Cloud Solution Architect) - Individual contributor
 * Reports to an M1
 * Extends Person base class
 */
export class CSA extends Person {
  /**
   * @param {number} id - Unique identifier
   * @param {string} name - CSA name
   * @param {string} qualifier - Qualifier (Apps, Infrastructure, Data, CAI)
   * @param {number} m1Id - ID of the M1 this CSA reports to
   * @param {number[]} completedCertIds - Array of certification IDs completed
   */
  constructor(id, name, qualifier, m1Id, completedCertIds = []) {
    super(id, name);
    this.qualifier = qualifier;
    this.m1Id = m1Id;
    this.completedCertIds = completedCertIds || [];
  }

  /**
   * Get the M1 this CSA reports to
   * @returns {number}
   */
  getManagerId() {
    return this.m1Id;
  }

  /**
   * Get the qualifier/specialization
   * @returns {string}
   */
  getQualifier() {
    return this.qualifier;
  }

  /**
   * Check if CSA has completed a specific certification
   * @param {number} certId - Certification ID
   * @returns {boolean}
   */
  hasCompleted(certId) {
    return this.completedCertIds.includes(certId);
  }

  /**
   * Add a completed certification
   * @param {number} certId - Certification ID
   */
  addCertification(certId) {
    if (!this.hasCompleted(certId)) {
      this.completedCertIds.push(certId);
    }
  }

  /**
   * Remove a certification
   * @param {number} certId - Certification ID
   */
  removeCertification(certId) {
    const index = this.completedCertIds.indexOf(certId);
    if (index > -1) {
      this.completedCertIds.splice(index, 1);
    }
  }

  /**
   * Calculate completion percentage for this CSA
   * @param {Certification[]} applicableCerts - Certifications that apply to this CSA
   * @returns {number} Percentage (0-100)
   */
  calculateCompletion(applicableCerts) {
    if (applicableCerts.length === 0) {
      return 100;
    }
    
    const completed = applicableCerts.filter(cert => 
      this.hasCompleted(cert.id)
    ).length;
    
    return Math.round((completed / applicableCerts.length) * 100);
  }

  /**
   * @override
   */
  toJSON() {
    return {
      ...super.toJSON(),
      qualifier: this.qualifier,
      m1Id: this.m1Id,
      completedCertIds: this.completedCertIds,
      role: 'CSA'
    };
  }

  /**
   * @override
   */
  isValid() {
    return super.isValid() && 
           this.qualifier && 
           this.qualifier.length > 0 &&
           this.m1Id > 0;
  }
}
