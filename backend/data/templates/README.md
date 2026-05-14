# CSV Templates for Data Import

This folder contains CSV template files for importing certification tracking data.

## ⚠️ Privacy Notice

**Only `certifications.csv` is committed to git** - it contains no PII (just cert catalog).

**`organization.csv` is excluded** because it contains PII:
- M2/M1 manager names
- CSA names  
- Individual completion status

## Simplified 2-File Import Structure

### 1️⃣ organization.csv (Contains PII - DO NOT COMMIT)

**All your organizational data and completions in ONE file:**

```csv
m2_name,m1_name,csa_name,qualifier,completed_certs
Sarah Johnson,Michael Chen,John Smith,Apps,"AZ-900,AZ-204,AI-900"
Sarah Johnson,Michael Chen,Jane Doe,Infrastructure,"AZ-900,AZ-104"
Sarah Johnson,Emily Rodriguez,Bob Wilson,Data,"DP-900,DP-203"
```

**Columns:**
- `m2_name` - Your M2 manager name
- `m1_name` - M1 manager name
- `csa_name` - CSA name
- `qualifier` - Must be: `Apps`, `Infrastructure`, `Data`, or `CAI`
- `completed_certs` - Comma-separated cert codes (wrap in quotes): `"AZ-900,AZ-204"`

**Benefits:**
- ✅ One row per CSA with all their info
- ✅ Hierarchy automatically inferred (M2 → M1 → CSA)
- ✅ Completions embedded directly
- ✅ Easy to export from Excel
- ✅ Easy to update

### 2️⃣ certifications.csv (No PII - CAN COMMIT)

**Catalog of available certifications:**

```csv
code,name,qualifiers
AZ-900,Azure Fundamentals,
AI-900,AI Fundamentals,
AZ-104,Azure Administrator,Infrastructure
AZ-204,Azure Developer,Apps
AZ-400,DevOps Engineer,Apps|Infrastructure
```

**Columns:**
- `code` - Certification code
- `name` - Certification name
- `qualifiers` - Empty for shared certs, or qualifier(s) separated by `|`

---

## Quick Start

### From Excel to CSV

1. **Create one sheet** with columns: `m2_name`, `m1_name`, `csa_name`, `qualifier`, `completed_certs`
2. **Fill in your data** - one row per CSA
3. **Export to CSV**: File → Save As → CSV (Comma delimited)
4. **Name it**: `organization.csv`
5. **Place it here**: `backend/data/templates/organization.csv`

### Run Import

```bash
npm run import-csv
```

Or from a custom folder:
```bash
npm run import-csv C:\MyData
```

---

## Example: 128 CSAs

Your Excel sheet would have 128 rows (one per CSA):

```csv
m2_name,m1_name,csa_name,qualifier,completed_certs
Sarah Johnson,Michael Chen,CSA #1,Apps,"AZ-900,AZ-204"
Sarah Johnson,Michael Chen,CSA #2,Infrastructure,"AZ-900,AZ-104,AZ-305"
Sarah Johnson,Emily Rodriguez,CSA #3,Data,"DP-900,DP-203"
Sarah Johnson,Emily Rodriguez,CSA #4,CAI,"AI-900,AI-102"
... (124 more rows)
```

From this ONE file, the import will:
1. ✅ Create 1 M2 (Sarah Johnson)
2. ✅ Create 7 M1s (Michael Chen, Emily Rodriguez, etc.)
3. ✅ Create 128 CSAs with correct M1 assignments
4. ✅ Record all completion data

---

## Full Documentation

See the root-level documentation:
- [CSV-IMPORT-GUIDE.md](../../CSV-IMPORT-GUIDE.md) - Complete import guide
- [EXCEL-EXPORT-REFERENCE.md](../../EXCEL-EXPORT-REFERENCE.md) - Quick reference
