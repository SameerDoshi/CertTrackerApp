import { M2Repository, M1Repository, CSARepository, CertificationRepository } from '../repositories/index.js';

/**
 * Service for calculating completion statistics and analytics
 */
export class AnalyticsService {
  constructor() {
    this.m2Repo = new M2Repository();
    this.m1Repo = new M1Repository();
    this.csaRepo = new CSARepository();
    this.certRepo = new CertificationRepository();
  }

  /**
   * Get completion data for an M2 and all subordinates
   * @param {number} m2Id
   * @returns {Promise<object>}
   */
  async getM2Completion(m2Id) {
    const m2 = await this.m2Repo.findById(m2Id);
    if (!m2) return null;

    const m1s = await this.m1Repo.findByM2Id(m2Id);
    const allCSAs = await this.csaRepo.findAll();
    const allCerts = await this.certRepo.findAll();

    const m1Data = [];
    for (const m1 of m1s) {
      const m1CSAs = allCSAs.filter(csa => csa.m1Id === m1.id);
      const completion = m1.calculateCompletion(m1CSAs, allCerts);
      
      m1Data.push({
        ...m1.toJSON(),
        completion,
        csaCount: m1CSAs.length
      });
    }

    const m2Completion = m2.calculateCompletion(m1s, allCSAs, allCerts);

    return {
      ...m2.toJSON(),
      completion: m2Completion,
      m1s: m1Data,
      totalCSAs: allCSAs.filter(csa => 
        m1s.some(m1 => m1.id === csa.m1Id)
      ).length
    };
  }

  /**
   * Get completion data for an M1 and all CSAs
   * @param {number} m1Id
   * @returns {Promise<object>}
   */
  async getM1Completion(m1Id) {
    const m1 = await this.m1Repo.findById(m1Id);
    if (!m1) return null;

    const csas = await this.csaRepo.findByM1Id(m1Id);
    const allCerts = await this.certRepo.findAll();

    const csaData = csas.map(csa => {
      const applicableCerts = allCerts.filter(cert => cert.appliesTo(csa.qualifier));
      const completion = csa.calculateCompletion(applicableCerts);
      
      return {
        ...csa.toJSON(),
        completion,
        requiredCertCount: applicableCerts.length,
        completedCertCount: csa.completedCertIds.length
      };
    });

    const m1Completion = m1.calculateCompletion(csas, allCerts);

    return {
      ...m1.toJSON(),
      completion: m1Completion,
      csas: csaData
    };
  }

  /**
   * Get completion data for a specific CSA
   * @param {number} csaId
   * @returns {Promise<object>}
   */
  async getCSACompletion(csaId) {
    const csa = await this.csaRepo.findById(csaId);
    if (!csa) return null;

    const allCerts = await this.certRepo.findAll();
    const applicableCerts = allCerts.filter(cert => cert.appliesTo(csa.qualifier));
    const completion = csa.calculateCompletion(applicableCerts);

    const certDetails = applicableCerts.map(cert => ({
      ...cert.toJSON(),
      completed: csa.hasCompleted(cert.id)
    }));

    return {
      ...csa.toJSON(),
      completion,
      certifications: certDetails,
      requiredCount: applicableCerts.length,
      completedCount: csa.completedCertIds.length
    };
  }

  /**
   * Get completion percentage for a specific certification across all CSAs
   * @param {number} certificationId
   * @returns {Promise<object>}
   */
  async getCertificationCompletion(certificationId) {
    const cert = await this.certRepo.findById(certificationId);
    if (!cert) return null;

    const allCSAs = await this.csaRepo.findAll();
    
    // Filter CSAs to only those who need this cert
    const applicableCSAs = allCSAs.filter(csa => cert.appliesTo(csa.qualifier));
    const completedCSAs = applicableCSAs.filter(csa => csa.hasCompleted(cert.id));
    
    const completionPercentage = applicableCSAs.length > 0
      ? Math.round((completedCSAs.length / applicableCSAs.length) * 100)
      : 0;

    return {
      ...cert.toJSON(),
      applicableCSACount: applicableCSAs.length,
      completedCSACount: completedCSAs.length,
      completionPercentage
    };
  }

  /**
   * Get all certifications with completion statistics
   * @returns {Promise<object[]>}
   */
  async getAllCertificationCompletions() {
    const allCerts = await this.certRepo.findAll();
    const results = [];
    for (const cert of allCerts) {
      results.push(await this.getCertificationCompletion(cert.id));
    }
    return results;
  }

  /**
   * Get dashboard overview
   * @returns {Promise<object>}
   */
  async getDashboardOverview() {
    const allM2s = await this.m2Repo.findAll();
    const allM1s = await this.m1Repo.findAll();
    const allCSAs = await this.csaRepo.findAll();
    const allCerts = await this.certRepo.findAll();

    // Calculate overall completion across all CSAs
    const completions = allCSAs.map(csa => {
      const applicableCerts = allCerts.filter(cert => cert.appliesTo(csa.qualifier));
      return csa.calculateCompletion(applicableCerts);
    });

    const overallCompletion = completions.length > 0
      ? Math.round(completions.reduce((sum, pct) => sum + pct, 0) / completions.length)
      : 0;

    const m2Data = [];
    for (const m2 of allM2s) {
      m2Data.push(await this.getM2Completion(m2.id));
    }

    return {
      overallCompletion,
      totalM2s: allM2s.length,
      totalM1s: allM1s.length,
      totalCSAs: allCSAs.length,
      totalCertifications: allCerts.length,
      m2s: m2Data
    };
  }
}
