import { getDatabase, saveDatabase } from '../database/connection.js';
import { M2 } from '../models/M2.js';

export class M2Repository {
  async getDb() {
    return await getDatabase();
  }

  /**
   * Get all M2s
   * @returns {Promise<M2[]>}
   */
  async findAll() {
    const db = await this.getDb();
    const result = db.exec('SELECT * FROM m2');
    if (!result.length || !result[0].values.length) return [];
    
    return result[0].values.map(row => new M2(row[0], row[1]));
  }

  /**
   * Get M2 by ID
   * @param {number} id
   * @returns {Promise<M2|null>}
   */
  async findById(id) {
    const db = await this.getDb();
    const result = db.exec('SELECT * FROM m2 WHERE id = ?', [id]);
    if (!result.length || !result[0].values.length) return null;
    
    const row = result[0].values[0];
    return new M2(row[0], row[1]);
  }

  /**
   * Create new M2
   * @param {string} name
   * @returns {Promise<M2>}
   */
  async create(name) {
    const db = await this.getDb();
    db.run('INSERT INTO m2 (name) VALUES (?)', [name]);
    const result = db.exec('SELECT last_insert_rowid()');
    const id = result[0].values[0][0];
    await saveDatabase();
    return new M2(id, name);
  }

  /**
   * Update M2
   * @param {number} id
   * @param {string} name
   * @returns {Promise<boolean>}
   */
  async update(id, name) {
    const db = await this.getDb();
    db.run('UPDATE m2 SET name = ? WHERE id = ?', [name, id]);
    await saveDatabase();
    return true;
  }

  /**
   * Delete M2
   * @param {number} id
   * @returns {Promise<boolean>}
   */
  async delete(id) {
    const db = await this.getDb();
    db.run('DELETE FROM m2 WHERE id = ?', [id]);
    await saveDatabase();
    return true;
  }
}
