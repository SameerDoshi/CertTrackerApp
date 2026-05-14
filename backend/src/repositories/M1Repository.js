import { getDatabase, saveDatabase } from '../database/connection.js';
import { M1 } from '../models/M1.js';

export class M1Repository {
  async getDb() {
    return await getDatabase();
  }

  /**
   * Get all M1s
   * @returns {Promise<M1[]>}
   */
  async findAll() {
    const db = await this.getDb();
    const result = db.exec('SELECT * FROM m1');
    if (!result.length || !result[0].values.length) return [];
    return result[0].values.map(row => new M1(row[0], row[1], row[2]));
  }

  /**
   * Get M1 by ID
   * @param {number} id
   * @returns {Promise<M1|null>}
   */
  async findById(id) {
    const db = await this.getDb();
    const result = db.exec('SELECT * FROM m1 WHERE id = ?', [id]);
    if (!result.length || !result[0].values.length) return null;
    const row = result[0].values[0];
    return new M1(row[0], row[1], row[2]);
  }

  /**
   * Get M1s by M2 ID
   * @param {number} m2Id
   * @returns {Promise<M1[]>}
   */
  async findByM2Id(m2Id) {
    const db = await this.getDb();
    const result = db.exec('SELECT * FROM m1 WHERE m2_id = ?', [m2Id]);
    if (!result.length || !result[0].values.length) return [];
    return result[0].values.map(row => new M1(row[0], row[1], row[2]));
  }

  /**
   * Create new M1
   * @param {string} name
   * @param {number} m2Id
   * @returns {Promise<M1>}
   */
  async create(name, m2Id) {
    const db = await this.getDb();
    db.run('INSERT INTO m1 (name, m2_id) VALUES (?, ?)', [name, m2Id]);
    const result = db.exec('SELECT last_insert_rowid()');
    const id = result[0].values[0][0];
    await saveDatabase();
    return new M1(id, name, m2Id);
  }

  /**
   * Update M1
   * @param {number} id
   * @param {string} name
   * @param {number} m2Id
   * @returns {Promise<boolean>}
   */
  async update(id, name, m2Id) {
    const db = await this.getDb();
    db.run('UPDATE m1 SET name = ?, m2_id = ? WHERE id = ?', [name, m2Id, id]);
    await saveDatabase();
    return true;
  }

  /**
   * Delete M1
   * @param {number} id
   * @returns {Promise<boolean>}
   */
  async delete(id) {
    const db = await this.getDb();
    db.run('DELETE FROM m1 WHERE id = ?', [id]);
    await saveDatabase();
    return true;
  }
}
