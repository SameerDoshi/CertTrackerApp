import { initializeSchema, saveDatabase } from '../database/connection.js';
import { M2Repository, M1Repository, CSARepository, CertificationRepository } from '../repositories/index.js';
import { Qualifier } from '../models/Qualifier.js';

// Initialize database
await initializeSchema();

const m2Repo = new M2Repository();
const m1Repo = new M1Repository();
const csaRepo = new CSARepository();
const certRepo = new CertificationRepository();

console.log('Creating sample data...');

// Create M2
const m2 = await m2Repo.create('Sarah Johnson');
console.log(`Created M2: ${m2.name}`);

// Create M1s
const m1a = await m1Repo.create('Michael Chen', m2.id);
const m1b = await m1Repo.create('Emily Rodriguez', m2.id);
console.log(`Created M1s: ${m1a.name}, ${m1b.name}`);

// Create CSAs
const csas = [
  await csaRepo.create('Alex Thompson', Qualifier.APPS, m1a.id),
  await csaRepo.create('Jordan Lee', Qualifier.INFRASTRUCTURE, m1a.id),
  await csaRepo.create('Taylor Swift', Qualifier.DATA, m1a.id),
  await csaRepo.create('Morgan Davis', Qualifier.CAI, m1b.id),
  await csaRepo.create('Casey Wilson', Qualifier.APPS, m1b.id),
  await csaRepo.create('Jamie Martinez', Qualifier.INFRASTRUCTURE, m1b.id),
];
console.log(`Created ${csas.length} CSAs`);

// Create Certifications
const certs = [
  // Shared certifications (apply to all)
  await certRepo.create('AZ-900', 'Azure Fundamentals', []),
  await certRepo.create('AI-900', 'AI Fundamentals', []),
  await certRepo.create('DP-900', 'Data Fundamentals', []),
  
  // Apps-specific
  await certRepo.create('AZ-204', 'Azure Developer Associate', [Qualifier.APPS]),
  await certRepo.create('AZ-400', 'DevOps Engineer Expert', [Qualifier.APPS]),
  
  // Infrastructure-specific
  await certRepo.create('AZ-104', 'Azure Administrator', [Qualifier.INFRASTRUCTURE]),
  await certRepo.create('AZ-305', 'Azure Solutions Architect', [Qualifier.INFRASTRUCTURE]),
  
  // Data-specific
  await certRepo.create('DP-203', 'Data Engineer Associate', [Qualifier.DATA]),
  await certRepo.create('DP-300', 'Database Administrator', [Qualifier.DATA]),
  
  // CAI-specific
  await certRepo.create('AI-102', 'AI Engineer Associate', [Qualifier.CAI]),
  await certRepo.create('AI-3003', 'Applied AI Engineer', [Qualifier.CAI]),
];
console.log(`Created ${certs.length} certifications`);

// Add some completions
// Alex Thompson (Apps) - 4/6 certs
await csaRepo.addCertification(csas[0].id, certs[0].id); // AZ-900
await csaRepo.addCertification(csas[0].id, certs[1].id); // AI-900
await csaRepo.addCertification(csas[0].id, certs[3].id); // AZ-204
await csaRepo.addCertification(csas[0].id, certs[4].id); // AZ-400

// Jordan Lee (Infrastructure) - 5/5 certs (100%)
await csaRepo.addCertification(csas[1].id, certs[0].id); // AZ-900
await csaRepo.addCertification(csas[1].id, certs[1].id); // AI-900
await csaRepo.addCertification(csas[1].id, certs[2].id); // DP-900
await csaRepo.addCertification(csas[1].id, certs[5].id); // AZ-104
await csaRepo.addCertification(csas[1].id, certs[6].id); // AZ-305

// Taylor Swift (Data) - 2/5 certs
await csaRepo.addCertification(csas[2].id, certs[0].id); // AZ-900
await csaRepo.addCertification(csas[2].id, certs[7].id); // DP-203

// Morgan Davis (CAI) - 3/5 certs
await csaRepo.addCertification(csas[3].id, certs[0].id); // AZ-900
await csaRepo.addCertification(csas[3].id, certs[1].id); // AI-900
await csaRepo.addCertification(csas[3].id, certs[9].id); // AI-102

// Casey Wilson (Apps) - 1/6 certs
await csaRepo.addCertification(csas[4].id, certs[0].id); // AZ-900

// Jamie Martinez (Infrastructure) - 3/5 certs
await csaRepo.addCertification(csas[5].id, certs[0].id); // AZ-900
await csaRepo.addCertification(csas[5].id, certs[1].id); // AI-900
await csaRepo.addCertification(csas[5].id, certs[5].id); // AZ-104

await saveDatabase();

console.log('\nDatabase initialized with sample data!');
console.log('\nSummary:');
console.log(`- 1 M2: ${m2.name}`);
console.log(`- 2 M1s reporting to M2`);
console.log(`- 6 CSAs across 4 qualifiers`);
console.log(`- 11 certifications (3 shared, 8 qualifier-specific)`);
console.log(`- Various completion statuses for reporting`);

process.exit(0);
