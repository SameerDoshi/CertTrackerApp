import fs from 'fs';
import { parse } from 'csv-parse/sync';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDatabase, initializeSchema, saveDatabase } from '../database/connection.js';
import { M2Repository } from '../repositories/M2Repository.js';
import { M1Repository } from '../repositories/M1Repository.js';
import { CSARepository } from '../repositories/CSARepository.js';
import { CertificationRepository } from '../repositories/CertificationRepository.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to CSV files - update these paths if your files are elsewhere
const CSV_DIR = process.argv[2] || path.join(__dirname, '../../data/templates');

const CSV_FILES = {
  organization: path.join(CSV_DIR, 'organization.csv'),
  certifications: path.join(CSV_DIR, 'certifications.csv')
};

/**
 * Read and parse a CSV file
 */
function readCSV(filePath) {
  if (!fs.existsSync(filePath)) {
    console.warn(`⚠️  File not found: ${filePath}`);
    return [];
  }
  
  const fileContent = fs.readFileSync(filePath, 'utf-8');
  return parse(fileContent, {
    columns: true,
    skip_empty_lines: true,
    trim: true
  });
}

/**
 * Parse organization data and extract hierarchy
 */
function parseOrganization(records) {
  const m2s = new Set();
  const m1s = new Map(); // m1Name -> m2Name
  const csas = [];
  const completions = [];
  
  for (const record of records) {
    // Extract M2
    if (record.m2_name) {
      m2s.add(record.m2_name);
    }
    
    // Extract M1 with M2 relationship
    if (record.m1_name && record.m2_name) {
      m1s.set(record.m1_name, record.m2_name);
    }
    
    // Extract CSA
    if (record.csa_name && record.m1_name && record.qualifier) {
      csas.push({
        name: record.csa_name,
        qualifier: record.qualifier,
        m1_name: record.m1_name
      });
    }
    
    // Extract completions
    if (record.csa_name && record.completed_certs) {
      const certCodes = record.completed_certs
        .split(',')
        .map(c => c.trim())
        .filter(c => c);
      
      for (const certCode of certCodes) {
        completions.push({
          csa_name: record.csa_name,
          cert_code: certCode
        });
      }
    }
  }
  
  return {
    m2s: Array.from(m2s),
    m1s: Array.from(m1s.entries()).map(([name, m2Name]) => ({ name, m2_name: m2Name })),
    csas,
    completions
  };
}

/**
 * Import M2 managers from parsed data
 */
async function importM2s(m2Names) {
  const m2Repo = new M2Repository();
  const imported = [];
  
  console.log('\n📊 Importing M2 Managers...');
  for (const name of m2Names) {
    const m2 = await m2Repo.create(name);
    imported.push(m2);
    console.log(`  ✓ Created M2: ${m2.name} (ID: ${m2.id})`);
  }
  
  return imported;
}

/**
 * Import M1 managers from parsed data
 */
async function importM1s(m1Records, m2Map) {
  const m1Repo = new M1Repository();
  const imported = [];
  
  console.log('\n📊 Importing M1 Managers...');
  for (const record of m1Records) {
    const m2 = m2Map.get(record.m2_name);
    if (!m2) {
      console.warn(`  ⚠️  M2 not found: ${record.m2_name} (skipping M1: ${record.name})`);
      continue;
    }
    
    const m1 = await m1Repo.create(record.name, m2.id);
    imported.push(m1);
    console.log(`  ✓ Created M1: ${m1.name} (ID: ${m1.id}) → M2: ${m2.name}`);
  }
  
  return imported;
}

/**
 * Import CSAs from parsed data
 */
async function importCSAs(csaRecords, m1Map) {
  const csaRepo = new CSARepository();
  const imported = [];
  
  console.log('\n📊 Importing CSAs...');
  for (const record of csaRecords) {
    const m1 = m1Map.get(record.m1_name);
    if (!m1) {
      console.warn(`  ⚠️  M1 not found: ${record.m1_name} (skipping CSA: ${record.name})`);
      continue;
    }
    
    const csa = await csaRepo.create(record.name, record.qualifier, m1.id);
    imported.push(csa);
    console.log(`  ✓ Created CSA: ${csa.name} (${csa.qualifier}) → M1: ${m1.name}`);
  }
  
  return imported;
}

/**
 * Import Certifications from CSV
 */
async function importCertifications(records) {
  const certRepo = new CertificationRepository();
  const imported = [];
  
  console.log('\n📊 Importing Certifications...');
  for (const record of records) {
    // Parse qualifiers - empty string = shared cert, pipe-separated = multiple qualifiers
    const qualifiers = record.qualifiers ? record.qualifiers.split('|').map(q => q.trim()).filter(q => q) : [];
    
    const cert = await certRepo.create(record.code, record.name, qualifiers);
    imported.push(cert);
    
    const qualifierText = qualifiers.length === 0 ? 'Shared' : qualifiers.join(', ');
    console.log(`  ✓ Created Cert: ${cert.code} - ${cert.name} [${qualifierText}]`);
  }
  
  return imported;
}

/**
 * Import Completion records from parsed data
 */
async function importCompletions(completionRecords, csaMap, certMap) {
  const csaRepo = new CSARepository();
  let imported = 0;
  
  console.log('\n📊 Importing Completion Records...');
  for (const record of completionRecords) {
    const csa = csaMap.get(record.csa_name);
    const cert = certMap.get(record.cert_code);
    
    if (!csa) {
      console.warn(`  ⚠️  CSA not found: ${record.csa_name}`);
      continue;
    }
    
    if (!cert) {
      console.warn(`  ⚠️  Certification not found: ${record.cert_code}`);
      continue;
    }
    
    const date = new Date().toISOString().split('T')[0];
    await csaRepo.addCertification(csa.id, cert.id, date);
    imported++;
    console.log(`  ✓ ${csa.name} completed ${cert.code}`);
  }
  
  return imported;
}

/**
 * Main import function
 */
async function importData() {
  try {
    console.log('🚀 Starting CSV Import...\n');
    console.log(`📁 Reading from: ${CSV_DIR}\n`);
    
    // Initialize database
    await getDatabase();
    await initializeSchema();
    console.log('✓ Database initialized');
    
    // Read CSV files
    const orgRecords = readCSV(CSV_FILES.organization);
    const certRecords = readCSV(CSV_FILES.certifications);
    
    if (orgRecords.length === 0) {
      console.error('\n❌ No organization data found. Please create organization.csv');
      process.exit(1);
    }
    
    // Parse organization hierarchy
    console.log('\n📋 Parsing organization structure...');
    const { m2s, m1s, csas, completions } = parseOrganization(orgRecords);
    
    console.log(`  M2 Managers: ${m2s.length}`);
    console.log(`  M1 Managers: ${m1s.length}`);
    console.log(`  CSAs: ${csas.length}`);
    console.log(`  Certifications: ${certRecords.length}`);
    console.log(`  Completions: ${completions.length}`);
    
    // Import in order (respecting foreign key relationships)
    const m2Objects = await importM2s(m2s);
    const m2Map = new Map(m2Objects.map(m2 => [m2.name, m2]));
    
    const m1Objects = await importM1s(m1s, m2Map);
    const m1Map = new Map(m1Objects.map(m1 => [m1.name, m1]));
    
    const certs = await importCertifications(certRecords);
    const certMap = new Map(certs.map(cert => [cert.code, cert]));
    
    const csaObjects = await importCSAs(csas, m1Map);
    const csaMap = new Map(csaObjects.map(csa => [csa.name, csa]));
    
    const completionCount = await importCompletions(completions, csaMap, certMap);
    
    // Summary
    console.log('\n' + '='.repeat(50));
    console.log('✅ Import Complete!');
    console.log('='.repeat(50));
    console.log(`  M2 Managers:     ${m2Objects.length}`);
    console.log(`  M1 Managers:     ${m1Objects.length}`);
    console.log(`  CSAs:            ${csaObjects.length}`);
    console.log(`  Certifications:  ${certs.length}`);
    console.log(`  Completions:     ${completionCount}`);
    console.log('='.repeat(50));
    
  } catch (error) {
    console.error('\n❌ Import failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Run the import
importData();
