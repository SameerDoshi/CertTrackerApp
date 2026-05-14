import { getDatabase, saveDatabase } from '../database/connection.js';
import { CSA } from '../models/CSA.js';

export class CSARepository {
  async getDb() {
    return await getDatabase();
  }

  /**
   * Get all CSAs
   * @returns {Promise<CSA[]>}
   */
  async findAll() {
    const db = await this.getDb();
    const result = db.exec('SELECT * FROM csa');
    if (!result.length || !result[0].values.length) return [];
    
    const csas = [];
    for (const row of result[0].values) {
      const completedCerts = await this._getCompletedCertifications(row[0]);
      csas.push(new CSA(row[0], row[1], row[2], row[3], completedCerts));
    }
    return csas;
  }

  /**
   * Get CSA by ID
   * @param {number} id
   * @returns {Promise<CSA|null>}
   */
  async findById(id) {
    const db = await this.getDb();
    const result = db.exec('SELECT * FROM csa WHERE id = ?', [id]);
    if (!result.length || !result[0].values.length) return null;
    
    const row = result[0].values[0];
    const completedCerts = await this._getCompletedCertifications(row[0]);
    return new CSA(row[0], row[1], row[2], row[3], completedCerts);
  }

  /**
   * Get CSAs by M1 ID
   * @param {number} m1Id
   * @returns {Promise<CSA[]>}
   */
  async findByM1Id(m1Id) {
    const db = await this.getDb();
    const result = db.exec('SELECT * FROM csa WHERE m1_id = ?', [m1Id]);
    if (!result.length || !result[0].values.length) return [];
    
    const csas = [];
    for (const row of result[0].values) {
      const completedCerts = await this._getCompletedCertifications(row[0]);
      csas.push(new CSA(row[0], row[1], row[2], row[3], completedCerts));
    }
    return csas;
  }

  /**
   * Get completed certification IDs for a CSA
   * @private
   * @param {number} csaId
   * @returns {Promise<number[]>}
   */
  async _getCompletedCertifications(csaId) {
    const db = await this.getDb();
    const result = db.exec('SELECT certification_id FROM csa_certification WHERE csa_id = ?', [csaId]);
    if (!result.length || !result[0].values.length) return [];
    return result[0].values.map(row => row[0]);
  }

  /**
   * Create new CSA
   * @param {string} name
   * @param {string} qualifier
   * @param {number} m1Id
   * @returns {Promise<CSA>}
   */
  async create(name, qualifier, m1Id) {
    const db = await this.getDb();
    db.run('INSERT INTO csa (name, qualifier, m1_id) VALUES (?, ?, ?)', [name, qualifier, m1Id]);
    const result = db.exec('SELECT last_insert_rowid()');
    const id = result[0].values[0][0];
    await saveDatabase();
    return new CSA(id, name, qualifier, m1Id, []);
  }

  /**
   * Update CSA
   * @param {number} id
   * @param {string} name
   * @param {string} qualifier
   * @param {number} m1Id
   * @returns {Promise<boolean>}
   */
  async update(id, name, qualifier, m1Id) {
    const db = await this.getDb();
    db.run('UPDATE csa SET name = ?, qualifier = ?, m1_id = ? WHERE id = ?', [name, qualifier, m1Id, id]);
    await saveDatabase();
    return true;
  }

  /**
   * Delete CSA
   * @param {number} id
   * @returns {Promise<boolean>}
   */
  async delete(id) {
    const db = await this.getDb();
    db.run('DELETE FROM csa_certification WHERE csa_id = ?', [id]);
    db.run('DELETE FROM csa WHERE id = ?', [id]);
    await saveDatabase();
    return true;
  }

  /**
   * Add certification completion for a CSA
   * @param {number} csaId
   * @param {number} certificationId
   * @param {string} completedDate - ISO date string
   * @returns {Promise<boolean>}
   */
  async addCertification(csaId, certificationId, completedDate = new Date().toISOString()) {
    const db = await this.getDb();
    db.run('INSERT OR REPLACE INTO csa_certification (csa_id, certification_id, completed_date) VALUES (?, ?, ?)',
      [csaId, certificationId, completedDate]);
    await saveDatabase();
    return true;
  }

  /**
   * Remove certification completion for a CSA
   * @param {number} csaId
   * @param {number} certificationId
   * @returns {Promise<boolean>}
   */
  async removeCertification(csaId, certificationId) {
    const db = await this.getDb();
    db.run('DELETE FROM csa_certification WHERE csa_id = ? AND certification_id = ?', [csaId, certificationId]);
    await saveDatabase();
    return true;
  }
}
