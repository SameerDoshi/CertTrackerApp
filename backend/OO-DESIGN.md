# Object-Oriented Design Documentation

## Overview

The Certification Tracker application uses a proper object-oriented design with inheritance, polymorphism, encapsulation, and abstraction.

## Class Hierarchy

```
Person (abstract base class)
├── Manager (abstract base class)
│   ├── M2 (concrete implementation)
│   └── M1 (concrete implementation)
└── CSA (concrete implementation)

Certification (standalone domain model)
Qualifier (enum)
```

## Base Classes

### Person (Abstract)

**Purpose**: Base class for all people in the organization

**Properties**:
- `id: number` - Unique identifier
- `name: string` - Person's name

**Methods**:
- `toJSON()` - Serialization
- `toString()` - String representation
- `isValid()` - Validation

**Design Note**: Cannot be instantiated directly (throws TypeError)

### Manager (Abstract) extends Person

**Purpose**: Abstract base class for all managers (M1 and M2)

**Abstract Methods** (must be implemented by subclasses):
- `calculateCompletion()` - Calculate team completion percentage
- `getLevel()` - Get management level (M1 or M2)
- `getDirectReports()` - Get people reporting to this manager

**Concrete Methods**:
- `getOrganizationSize(allReports)` - Count people in organization

**Design Note**: Cannot be instantiated directly (throws TypeError)

## Concrete Classes

### M2 extends Manager

**Purpose**: Highest-level manager with M1s reporting to them

**Additional Properties**:
- `_m1s: M1[]` - Array of M1s (private, use setDirectReports)

**Implemented Methods**:
- `getLevel()` → "M2"
- `getDirectReports()` → M1[]
- `calculateCompletion(m1s, allCSAs, allCerts)` → number (0-100)

**Additional Methods**:
- `setDirectReports(m1s)` - Set M1s reporting to this M2
- `getTotalCSACount(allCSAs)` - Get total CSAs in organization

### M1 extends Manager

**Purpose**: Mid-level manager with CSAs reporting to them, reports to M2

**Additional Properties**:
- `m2Id: number` - ID of M2 this M1 reports to
- `_csas: CSA[]` - Array of CSAs (private, use setDirectReports)

**Implemented Methods**:
- `getLevel()` → "M1"
- `getDirectReports()` → CSA[]
- `calculateCompletion(csas, allCerts)` → number (0-100)

**Additional Methods**:
- `getManagerId()` → number (M2 ID)
- `setDirectReports(csas)` - Set CSAs reporting to this M1
- `getCSACountByQualifier(qualifier)` - Count CSAs by qualifier

### CSA extends Person

**Purpose**: Cloud Solution Architect (individual contributor), reports to M1

**Additional Properties**:
- `qualifier: string` - Specialization (Apps, Infrastructure, Data, CAI)
- `m1Id: number` - ID of M1 this CSA reports to
- `completedCertIds: number[]` - Array of completed certification IDs

**Methods**:
- `getManagerId()` → number (M1 ID)
- `getQualifier()` → string
- `hasCompleted(certId)` → boolean
- `addCertification(certId)` - Add a certification
- `removeCertification(certId)` - Remove a certification
- `calculateCompletion(applicableCerts)` → number (0-100)

**Overridden Methods**:
- `isValid()` - Extended validation for CSA-specific fields

### Certification (Standalone Domain Model)

**Purpose**: Represents a certification that CSAs can complete

**Properties**:
- `id: number` - Unique identifier
- `code: string` - Certification code (e.g., "AI-900")
- `name: string` - Full name
- `qualifiers: string[]` - Array of qualifiers (empty = shared)

**Methods**:
- `appliesTo(qualifier)` → boolean - Check if cert applies to qualifier
- `isShared()` → boolean - True if applies to all qualifiers
- `toJSON()` - Serialization

## OO Principles Demonstrated

### 1. Inheritance

```javascript
// CSA inherits from Person
const csa = new CSA(1, "Alex", "Apps", 5);
console.log(csa instanceof Person);    // true
console.log(csa instanceof CSA);       // true
console.log(csa.toString());           // Uses Person.toString()

// M1 inherits from Manager and Person
const m1 = new M1(2, "Michael", 10);
console.log(m1 instanceof Person);     // true
console.log(m1 instanceof Manager);    // true
console.log(m1 instanceof M1);         // true
```

### 2. Polymorphism

```javascript
// All people share common interface
const people = [m2, m1, csa];
people.forEach(person => {
  console.log(person.toString());      // Works for all
  console.log(person.isValid());       // Works for all
});

// Managers share common interface
const managers = [m2, m1];
managers.forEach(manager => {
  const level = manager.getLevel();    // M2 or M1
  const completion = manager.calculateCompletion(...);
});
```

### 3. Encapsulation

- Business logic is encapsulated within classes
- Data validation in `isValid()` methods
- Private fields use `_` prefix convention
- Public API through methods (getters/setters)

### 4. Abstraction

```javascript
// Cannot instantiate abstract classes
new Person(1, "Test");   // Throws TypeError
new Manager(1, "Test");  // Throws TypeError

// Must implement abstract methods
class BadManager extends Manager {
  // Missing calculateCompletion() - will throw at runtime
}
```

### 5. Single Responsibility Principle

- **Person**: Basic person data and validation
- **Manager**: Manager-specific behavior and calculations
- **M2/M1**: Level-specific implementation details
- **CSA**: Individual contributor with certifications
- **Certification**: Certification data and qualifier logic

## Usage Examples

### Creating Objects

```javascript
import { M2, M1, CSA, Certification } from './models/index.js';

// Create hierarchy
const m2 = new M2(1, 'Sarah Johnson');
const m1 = new M1(2, 'Michael Chen', m2.id);
const csa = new CSA(3, 'Alex Thompson', 'Apps', m1.id);

// Create certifications
const cert = new Certification(1, 'AI-900', 'AI Fundamentals', []);
```

### Working with Polymorphism

```javascript
import { isManager, getManagers, getCSAs } from './utils/ooDemo.js';

const people = [m2, m1, csa];

// Filter by type
const managers = getManagers(people);  // [m2, m1]
const csas = getCSAs(people);          // [csa]

// Check type
if (isManager(person)) {
  console.log(`${person.name} is a ${person.getLevel()}`);
}
```

### Calculating Completion

```javascript
// M1 calculates completion for their CSAs
const m1Completion = m1.calculateCompletion(csas, allCertifications);

// M2 calculates completion for their organization
const m2Completion = m2.calculateCompletion(m1s, allCSAs, allCertifications);

// CSA calculates their own completion
const applicableCerts = allCerts.filter(c => c.appliesTo(csa.qualifier));
const csaCompletion = csa.calculateCompletion(applicableCerts);
```

## Benefits of This Design

1. **Maintainability**: Clear class responsibilities
2. **Extensibility**: Easy to add new manager levels or person types
3. **Type Safety**: `instanceof` checks work correctly
4. **Reusability**: Common behavior in base classes
5. **Testability**: Each class can be tested independently
6. **Clear Contracts**: Abstract methods define required implementation

## Future Extensions

The OO design makes it easy to add:

- **M3 level** - Just extend Manager, implement required methods
- **Contractors** - Extend Person, add contract-specific logic
- **Teams** - Add Team class with collection of CSAs
- **Skills** - Add Skill class, extend Person with skills collection
- **Performance Reviews** - Add Review class linked to Person
