import initSqlJs from 'sql.js';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let db = null;
let SQL = null;

/**
 * Initialize SQL.js
 */
async function initSql() {
  if (!SQL) {
    SQL = await initSqlJs();
  }
  return SQL;
}

/**
 * Get or create database connection
 * @returns {Promise<Database>} SQLite database instance
 */
export async function getDatabase() {
  if (!db) {
    await initSql();
    const dbPath = path.join(__dirname, '..', '..', 'certtracker.db');
    
    try {
      const fileBuffer = fs.readFileSync(dbPath);
      db = new SQL.Database(fileBuffer);
    } catch (err) {
      // Database file doesn't exist, create new one
      db = new SQL.Database();
    }
  }
  return db;
}

/**
 * Save database to file
 */
export async function saveDatabase() {
  if (db) {
    const dbPath = path.join(__dirname, '..', '..', 'certtracker.db');
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
}

/**
 * Initialize database schema
 */
export async function initializeSchema() {
  const db = await getDatabase();
  
  // Create M2 table
  db.run(`
    CREATE TABLE IF NOT EXISTS m2 (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    )
  `);

  // Create M1 table
  db.run(`
    CREATE TABLE IF NOT EXISTS m1 (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      m2_id INTEGER NOT NULL,
      FOREIGN KEY (m2_id) REFERENCES m2(id)
    )
  `);

  // Create CSA table
  db.run(`
    CREATE TABLE IF NOT EXISTS csa (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      qualifier TEXT NOT NULL,
      m1_id INTEGER NOT NULL,
      FOREIGN KEY (m1_id) REFERENCES m1(id)
    )
  `);

  // Create Certification table
  db.run(`
    CREATE TABLE IF NOT EXISTS certification (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      qualifiers TEXT  -- JSON array of qualifiers (empty = shared)
    )
  `);

  // Create CSA-Certification junction table (many-to-many)
  db.run(`
    CREATE TABLE IF NOT EXISTS csa_certification (
      csa_id INTEGER NOT NULL,
      certification_id INTEGER NOT NULL,
      completed_date TEXT,
      PRIMARY KEY (csa_id, certification_id),
      FOREIGN KEY (csa_id) REFERENCES csa(id),
      FOREIGN KEY (certification_id) REFERENCES certification(id)
    )
  `);

  await saveDatabase();
  console.log('Database schema initialized successfully');
}

/**
 * Close database connection
 */
export async function closeDatabase() {
  if (db) {
    await saveDatabase();
    db.close();
    db = null;
  }
}
