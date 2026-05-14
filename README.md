# Certification Tracker

A comprehensive application to track certification completion across organizational hierarchy.

## Features

- Track certifications by CSA (Cloud Solution Architects)
- Organizational hierarchy: M2 → M1 → CSA
- Qualifier-based certification requirements (Apps, Infrastructure, Data, CAI)
- Completion percentage at all levels (M2, M1, CSA)
- Certification-wide completion tracking

## 🔒 Privacy & Security

**PII Protection**: CSV data files and database files are excluded from git to protect employee names and organizational data.

Files excluded from version control:
- `backend/data/templates/organization.csv` (M2, M1, CSA names and completions)
- `*.db` (SQLite database files)

**Included in git:**
- `backend/data/templates/certifications.csv` (certification catalog - no PII)

To remove previously committed PII files:
```bash
.\remove-pii-from-git.ps1
```

## Architecture

- **Backend**: Node.js + Express + SQLite
- **Frontend**: React + Vite
- **Design**: Object-oriented with inheritance

### OO Class Hierarchy

```
Person (abstract base class)
├── Manager (abstract base class)
│   ├── M2 (concrete - highest level manager)
│   └── M1 (concrete - mid-level manager)
└── CSA (concrete - Cloud Solution Architect)

Certification (domain model)
Qualifier (enum for specializations)
```

**Key OO Principles:**
- **Inheritance**: Person → Manager → M1/M2, Person → CSA
- **Polymorphism**: All people share common Person interface
- **Encapsulation**: Business logic encapsulated in domain classes
- **Abstraction**: Manager is abstract, enforcing calculateCompletion()
- **Repository Pattern**: Clean separation of data access

## Getting Started

### Backend Setup

```bash
cd backend
npm install
npm run init-db  # Initialize database with schema
npm run dev      # Start development server

# Optional: Test OO design
node src/scripts/testOO.js
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev      # Start development server
```

## Data Import

### CSV Import (Best for Large Datasets) - SIMPLIFIED!

Perfect for importing 100+ CSAs from Excel - now with just **2 CSV files**:

**What you need:**
1. `organization.csv` - All org hierarchy + completions in ONE file
2. `certifications.csv` - Certification catalog (already provided)

```bash
cd backend
npm run import-csv              # Uses templates folder
npm run import-csv C:\MyData\   # Uses custom folder
```

**Super Quick Steps:**
1. Create one Excel sheet with columns: `m2_name`, `m1_name`, `csa_name`, `qualifier`, `completed_certs`
2. One row per CSA (128 rows for 128 CSAs)
3. Export to CSV as `organization.csv`
4. Run `npm run import-csv`
5. Done! View at http://localhost:5173

📖 **Full Guide**: See [CSV-IMPORT-GUIDE.md](CSV-IMPORT-GUIDE.md) for detailed instructions and examples.
📋 **Quick Reference**: See [EXCEL-EXPORT-REFERENCE.md](EXCEL-EXPORT-REFERENCE.md) for column specifications.

### Other Import Methods

- **Sample data**: `npm run init-db` (creates 1 M2, 2 M1s, 6 CSAs, 11 certs)
- **Add more**: `npm run add-data` (adds 4 CSAs, 3 certs)
- **REST API**: See [DATA-POPULATION.md](DATA-POPULATION.md) for PowerShell examples

## Project Structure

```
certtracker/
├── backend/
│   ├── src/
│   │   ├── models/        # Domain models (OO classes)
│   │   ├── repositories/  # Data access layer
│   │   ├── routes/        # API routes
│   │   ├── services/      # Business logic
│   │   └── server.js      # Express server
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── services/      # API client
│   │   └── App.jsx        # Main app component
│   └── package.json
└── README.md
```
