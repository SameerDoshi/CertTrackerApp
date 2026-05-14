import { demonstrateOOPrinciples } from '../utils/ooDemo.js';

console.log('\n🎓 Certification Tracker - OO Design Demonstration\n');
console.log('This demonstrates the object-oriented class hierarchy:\n');

demonstrateOOPrinciples();

console.log('\n✅ OO refactoring complete!');
console.log('\nClass Hierarchy:');
console.log('  Person (abstract base)');
console.log('  ├── Manager (abstract base)');
console.log('  │   ├── M2 (concrete - top-level manager)');
console.log('  │   └── M1 (concrete - mid-level manager)');
console.log('  └── CSA (concrete - individual contributor)');
console.log('\nAdditional Classes:');
console.log('  • Certification (domain model)');
console.log('  • Qualifier (enum)');
console.log('\n');

process.exit(0);
