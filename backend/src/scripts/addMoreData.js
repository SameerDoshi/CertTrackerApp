/**
 * Add additional data to the certification tracker
 * Run this after initDatabase.js to add more sample data
 */

import { M2Repository, M1Repository, CSARepository, CertificationRepository } from '../repositories/index.js';
import { Qualifier } from '../models/Qualifier.js';
import { saveDatabase } from '../database/connection.js';

const m2Repo = new M2Repository();
const m1Repo = new M1Repository();
const csaRepo = new CSARepository();
const certRepo = new CertificationRepository();

console.log('Adding additional data...\n');

// Get existing data
const existingM2s = await m2Repo.findAll();
const existingM1s = await m1Repo.findAll();
const existingCerts = await certRepo.findAll();

if (existingM2s.length === 0) {
  console.log('❌ No M2s found. Run npm run init-db first!');
  process.exit(1);
}

// ==========================================
// CUSTOMIZE YOUR DATA BELOW
// ==========================================

// Add more CSAs
console.log('📋 Adding CSAs...');

const newCSAs = [
  { name: 'David Kim', qualifier: Qualifier.DATA, m1Id: existingM1s[0].id },
  { name: 'Lisa Anderson', qualifier: Qualifier.INFRASTRUCTURE, m1Id: existingM1s[1].id },
  { name: 'Chris Martinez', qualifier: Qualifier.APPS, m1Id: existingM1s[0].id },
  { name: 'Rachel Green', qualifier: Qualifier.CAI, m1Id: existingM1s[1].id },
];

const createdCSAs = [];
for (const csaData of newCSAs) {
  const csa = await csaRepo.create(csaData.name, csaData.qualifier, csaData.m1Id);
  createdCSAs.push(csa);
  console.log(`  ✓ Created: ${csa.name} (${csa.qualifier})`);
}

// Add more certifications (if you want)
console.log('\n📜 Adding Certifications...');

const newCerts = [
  { code: 'AZ-500', name: 'Azure Security Engineer', qualifiers: [Qualifier.INFRASTRUCTURE] },
  { code: 'SC-900', name: 'Security Fundamentals', qualifiers: [] }, // Shared
  { code: 'PL-300', name: 'Power BI Data Analyst', qualifiers: [Qualifier.DATA] },
];

const createdCerts = [];
for (const certData of newCerts) {
  try {
    const cert = await certRepo.create(certData.code, certData.name, certData.qualifiers);
    createdCerts.push(cert);
    console.log(`  ✓ Created: ${cert.code} - ${cert.name}${cert.isShared() ? ' (Shared)' : ''}`);
  } catch (err) {
    console.log(`  ⚠ Skipped: ${certData.code} (may already exist)`);
  }
}

// Add some completion records
console.log('\n✅ Adding Completion Records...');

// David Kim completes some Data certs
await csaRepo.addCertification(createdCSAs[0].id, existingCerts[0].id); // AZ-900
await csaRepo.addCertification(createdCSAs[0].id, existingCerts[2].id); // DP-900
await csaRepo.addCertification(createdCSAs[0].id, existingCerts[7].id); // DP-203
console.log(`  ✓ ${createdCSAs[0].name} completed 3 certifications`);

// Lisa Anderson completes Infrastructure certs
await csaRepo.addCertification(createdCSAs[1].id, existingCerts[0].id); // AZ-900
await csaRepo.addCertification(createdCSAs[1].id, existingCerts[5].id); // AZ-104
console.log(`  ✓ ${createdCSAs[1].name} completed 2 certifications`);

// Chris Martinez completes Apps certs
await csaRepo.addCertification(createdCSAs[2].id, existingCerts[0].id); // AZ-900
await csaRepo.addCertification(createdCSAs[2].id, existingCerts[1].id); // AI-900
await csaRepo.addCertification(createdCSAs[2].id, existingCerts[3].id); // AZ-204
await csaRepo.addCertification(createdCSAs[2].id, existingCerts[4].id); // AZ-400
console.log(`  ✓ ${createdCSAs[2].name} completed 4 certifications`);

// Save database
await saveDatabase();

console.log('\n✅ Additional data added successfully!');
console.log(`\nNew totals:`);
console.log(`  - CSAs: ${(await csaRepo.findAll()).length}`);
console.log(`  - Certifications: ${(await certRepo.findAll()).length}`);
console.log(`\nRefresh http://localhost:5173 to see the new data!`);

process.exit(0);
