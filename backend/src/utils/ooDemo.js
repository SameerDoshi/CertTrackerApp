/**
 * Demonstration of the OO inheritance structure
 * This file showcases how the class hierarchy works
 */

import { M2, M1, CSA, Person, Manager } from '../models/index.js';
import { Qualifier } from '../models/Qualifier.js';

/**
 * Example demonstrating polymorphism and inheritance
 */
export function demonstrateOOPrinciples() {
  console.log('=== OO Inheritance Demonstration ===\n');

  // Create instances
  const m2 = new M2(1, 'Sarah Johnson');
  const m1 = new M1(2, 'Michael Chen', m2.id);
  const csa = new CSA(3, 'Alex Thompson', Qualifier.APPS, m1.id);

  // Polymorphism - all inherit from Person
  const people = [m2, m1, csa];
  
  console.log('1. All classes inherit from Person:');
  people.forEach(person => {
    console.log(`   ${person.toString()}`);
    console.log(`   - Is valid: ${person.isValid()}`);
    console.log(`   - Is Person: ${person instanceof Person}`);
    if (person instanceof Manager) {
      console.log(`   - Is Manager: true (Level: ${person.getLevel()})`);
    }
    if (person instanceof CSA) {
      console.log(`   - Is CSA: true (Qualifier: ${person.getQualifier()})`);
    }
    console.log();
  });

  // Managers have common interface
  const managers = people.filter(p => p instanceof Manager);
  console.log('2. Manager hierarchy:');
  managers.forEach(manager => {
    console.log(`   ${manager.name} (${manager.getLevel()})`);
    try {
      // This would throw an error without proper data
      console.log(`   - Reports: ${manager.getDirectReports().length}`);
    } catch (e) {
      console.log(`   - calculateCompletion requires data`);
    }
  });
  console.log();

  // CSAs have reporting chain
  console.log('3. Reporting structure:');
  console.log(`   CSA ${csa.name} reports to M1 ID: ${csa.getManagerId()}`);
  console.log(`   M1 ${m1.name} reports to M2 ID: ${m1.getManagerId()}`);
  console.log(`   M2 ${m2.name} is at the top`);
  console.log();

  // JSON serialization preserves hierarchy info
  console.log('4. JSON representation:');
  console.log('   M2:', JSON.stringify(m2.toJSON(), null, 2));
  console.log('   M1:', JSON.stringify(m1.toJSON(), null, 2));
  console.log('   CSA:', JSON.stringify(csa.toJSON(), null, 2));
  console.log();

  console.log('=== OO Principles Demonstrated ===');
  console.log('✓ Inheritance: Person <- Manager <- M1/M2, Person <- CSA');
  console.log('✓ Encapsulation: Data and methods grouped in classes');
  console.log('✓ Polymorphism: All people share common Person interface');
  console.log('✓ Abstraction: Manager is abstract base for M1/M2');
  console.log('✓ Single Responsibility: Each class has one clear purpose');
}

/**
 * Utility to check if an object is a manager
 * @param {Person} person
 * @returns {boolean}
 */
export function isManager(person) {
  return person instanceof Manager;
}

/**
 * Utility to get all managers from a list of people
 * @param {Person[]} people
 * @returns {Manager[]}
 */
export function getManagers(people) {
  return people.filter(p => p instanceof Manager);
}

/**
 * Utility to get all CSAs from a list of people
 * @param {Person[]} people
 * @returns {CSA[]}
 */
export function getCSAs(people) {
  return people.filter(p => p instanceof CSA);
}

/**
 * Get the reporting chain for a person
 * @param {Person} person
 * @param {Map<number, Person>} peopleMap - Map of ID to Person
 * @returns {Person[]}
 */
export function getReportingChain(person, peopleMap) {
  const chain = [person];
  let current = person;

  while (current.getManagerId && current.getManagerId()) {
    const manager = peopleMap.get(current.getManagerId());
    if (manager) {
      chain.push(manager);
      current = manager;
    } else {
      break;
    }
  }

  return chain;
}
