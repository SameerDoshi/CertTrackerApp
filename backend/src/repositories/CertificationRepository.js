import { getDatabase, saveDatabase } from '../database/connection.js';
import { Certification } from '../models/Certification.js';

export class CertificationRepository {
  async getDb() {
    return await getDatabase();
  }

  /**
   * Get all certifications
   * @returns {Promise<Certification[]>}
   */
  async findAll() {
    const db = await this.getDb();
    const result = db.exec('SELECT * FROM certification');
    if (!result.length || !result[0].values.length) return [];
    return result[0].values.map(row => this._rowToModel(row));
  }

  /**
   * Get certification by ID
   * @param {number} id
   * @returns {Promise<Certification|null>}
   */
  async findById(id) {
    const db = await this.getDb();
    const result = db.exec('SELECT * FROM certification WHERE id = ?', [id]);
    if (!result.length || !result[0].values.length) return null;
    return this._rowToModel(result[0].values[0]);
  }

  /**
   * Get certification by code
   * @param {string} code
   * @returns {Promise<Certification|null>}
   */
  async findByCode(code) {
    const db = await this.getDb();
    const result = db.exec('SELECT * FROM certification WHERE code = ?', [code]);
    if (!result.length || !result[0].values.length) return null;
    return this._rowToModel(result[0].values[0]);
  }

  /**
   * Convert database row to Certification model
   * @private
   */
  _rowToModel(row) {
    const qualifiers = row[3] ? JSON.parse(row[3]) : [];
    return new Certification(row[0], row[1], row[2], qualifiers);
  }

  /**
   * Create new certification
   * @param {string} code
   * @param {string} name
   * @param {string[]} qualifiers - Empty array for shared certs
   * @returns {Promise<Certification>}
   */
  async create(code, name, qualifiers = []) {
    const db = await this.getDb();
    const qualifiersJson = JSON.stringify(qualifiers);
    db.run('INSERT INTO certification (code, name, qualifiers) VALUES (?, ?, ?)', [code, name, qualifiersJson]);
    const result = db.exec('SELECT last_insert_rowid()');
    const id = result[0].values[0][0];
    await saveDatabase();
    return new Certification(id, code, name, qualifiers);
  }

  /**
   * Update certification
   * @param {number} id
   * @param {string} code
   * @param {string} name
   * @param {string[]} qualifiers
   * @returns {Promise<boolean>}
   */
  async update(id, code, name, qualifiers) {
    const db = await this.getDb();
    const qualifiersJson = JSON.stringify(qualifiers);
    db.run('UPDATE certification SET code = ?, name = ?, qualifiers = ? WHERE id = ?', [code, name, qualifiersJson, id]);
    await saveDatabase();
    return true;
  }

  /**
   * Delete certification
   * @param {number} id
   * @returns {Promise<boolean>}
   */
  async delete(id) {
    const db = await this.getDb();
    db.run('DELETE FROM csa_certification WHERE certification_id = ?', [id]);
    db.run('DELETE FROM certification WHERE id = ?', [id]);
    await saveDatabase();
    return true;
  }

  /**
   * Get completion count for a specific certification
   * @param {number} certificationId
   * @returns {Promise<number>} Number of CSAs who completed this cert
   */
  async getCompletionCount(certificationId) {
    const db = await this.getDb();
    const result = db.exec('SELECT COUNT(*) as count FROM csa_certification WHERE certification_id = ?', [certificationId]);
    if (!result.length || !result[0].values.length) return 0;
    return result[0].values[0][0];
  }
}
