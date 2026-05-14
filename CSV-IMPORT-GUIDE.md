# 📥 CSV Import Guide - Simplified!

## ⚠️ Privacy Notice

**`organization.csv` is excluded from git** because it contains PII:
- M2/M1 manager names
- CSA names
- Individual completion status

**`certifications.csv` can be committed** - it's just a catalog of certs (no PII).

---

## 🎯 New Simplified Structure

You only need **2 CSV files** instead of 5!

### File 1: organization.csv (Contains PII - DO NOT COMMIT)

**All your org hierarchy and completions in ONE file:**

| Column | Description | Example |
|--------|-------------|---------|
| `m2_name` | M2 manager name | Sarah Johnson |
| `m1_name` | M1 manager name | Michael Chen |
| `csa_name` | CSA name | John Smith |
| `qualifier` | Apps, Infrastructure, Data, or CAI | Apps |
| `completed_certs` | Comma-separated cert codes (in quotes) | "AZ-900,AZ-204,AI-900" |

**Example:**
```csv
m2_name,m1_name,csa_name,qualifier,completed_certs
Sarah Johnson,Michael Chen,John Smith,Apps,"AZ-900,AZ-204,AI-900"
Sarah Johnson,Michael Chen,Jane Doe,Infrastructure,"AZ-900,AZ-104"
Sarah Johnson,Emily Rodriguez,Bob Wilson,Data,"DP-900,DP-203"
Sarah Johnson,Emily Rodriguez,Alice Cooper,CAI,"AI-900,AI-102"
```

### File 2: certifications.csv (No PII - CAN COMMIT)

**Catalog of available certifications:**

| Column | Description | Example |
|--------|-------------|---------|
| `code` | Certification code | AZ-900 |
| `name` | Certification name | Azure Fundamentals |
| `qualifiers` | Empty for shared, or qualifier(s) with `\|` | Apps\|Infrastructure |

**Example:**
```csv
code,name,qualifiers
AZ-900,Azure Fundamentals,
AI-900,AI Fundamentals,
AZ-104,Azure Administrator,Infrastructure
AZ-204,Azure Developer,Apps
AZ-400,DevOps Engineer,Apps|Infrastructure
DP-203,Data Engineer,Data
AI-102,AI Engineer,CAI
```

---

## 📋 Step-by-Step: Excel to Import

### Step 1: Create Your Excel Sheet

Create ONE sheet with these columns:

| m2_name | m1_name | csa_name | qualifier | completed_certs |
|---------|---------|----------|-----------|-----------------|
| Sarah Johnson | Michael Chen | John Smith | Apps | AZ-900,AZ-204 |
| Sarah Johnson | Michael Chen | Jane Doe | Infrastructure | AZ-900,AZ-104,AZ-305 |
| Sarah Johnson | Emily Rodriguez | Bob Wilson | Data | DP-900,DP-203 |
| ... | ... | ... | ... | ... |

**Tips:**
- ✅ One row per CSA (128 rows for 128 CSAs)
- ✅ Repeat M2/M1 names for each CSA that reports to them
- ✅ Qualifiers must be exactly: `Apps`, `Infrastructure`, `Data`, or `CAI`
- ✅ Completed certs: comma-separated list (Excel will auto-add quotes on export)

### Step 2: Export to CSV

1. **File → Save As**
2. Choose **CSV (Comma delimited) (*.csv)**
3. Name it: `organization.csv`
4. Save to: `backend/data/templates/organization.csv`

### Step 3: Verify certifications.csv

Make sure `backend/data/templates/certifications.csv` has all your certs defined:

```csv
code,name,qualifiers
AZ-900,Azure Fundamentals,
AI-900,AI Fundamentals,
DP-900,Data Fundamentals,
AZ-104,Azure Administrator,Infrastructure
AZ-204,Azure Developer,Apps
AZ-305,Azure Solutions Architect,Infrastructure
AZ-400,DevOps Engineer,Apps|Infrastructure
DP-203,Data Engineer,Data
AI-102,AI Engineer,CAI
SC-300,Identity and Access Administrator,Infrastructure
PL-300,Power BI Data Analyst,Data
AZ-500,Azure Security Engineer,Infrastructure
SC-900,Security Fundamentals,
```

### Step 4: Run Import

```bash
cd backend
npm run import-csv
```

Or from custom folder:
```bash
npm run import-csv C:\MyData
```

---

## 🚀 What You'll See

```
🚀 Starting CSV Import...

📋 Parsing organization structure...
  M2 Managers: 1
  M1 Managers: 7
  CSAs: 128
  Certifications: 13
  Completions: 450

📊 Importing M2 Managers...
  ✓ Created M2: Sarah Johnson (ID: 1)

📊 Importing M1 Managers...
  ✓ Created M1: Michael Chen (ID: 1) → M2: Sarah Johnson
  ✓ Created M1: Emily Rodriguez (ID: 2) → M2: Sarah Johnson
  ... (5 more)

📊 Importing Certifications...
  ✓ Created Cert: AZ-900 - Azure Fundamentals [Shared]
  ... (12 more)

📊 Importing CSAs...
  ✓ Created CSA: John Smith (Apps) → M1: Michael Chen
  ... (127 more)

📊 Importing Completion Records...
  ✓ John Smith completed AZ-900
  ✓ John Smith completed AZ-204
  ... (448 more)

==================================================
✅ Import Complete!
==================================================
  M2 Managers:     1
  M1 Managers:     7
  CSAs:            128
  Certifications:  13
  Completions:     450
==================================================
```

---

## 💡 Benefits of This Approach

### ✅ Simple
- Just one Excel sheet to maintain
- No need to split into 5 separate files
- Easy to copy/paste from your existing tracking sheet

### ✅ Fast
- Export once, import once
- 128 CSAs imported in ~5 seconds

### ✅ Easy to Update
- Edit your Excel sheet
- Re-export to CSV
- Re-run `npm run import-csv`
- Done!

### ✅ Privacy Protected
- organization.csv is automatically excluded from git
- Only certifications catalog is committed (no PII)

---

## 📊 Example: Your 128 CSAs

Your Excel sheet would look like this:

```
Row 1:  Sarah Johnson | Michael Chen      | CSA #1  | Apps            | AZ-900,AZ-204
Row 2:  Sarah Johnson | Michael Chen      | CSA #2  | Infrastructure  | AZ-900,AZ-104,AZ-305
Row 3:  Sarah Johnson | Michael Chen      | CSA #3  | Apps            | AZ-900,AZ-204,AZ-400
Row 4:  Sarah Johnson | Emily Rodriguez   | CSA #4  | Data            | DP-900,DP-203
Row 5:  Sarah Johnson | Emily Rodriguez   | CSA #5  | CAI             | AI-900,AI-102
Row 6:  Sarah Johnson | David Park        | CSA #6  | Apps            | AZ-900
...
Row 128: Sarah Johnson | Kevin Brown      | CSA #128| Infrastructure  | AZ-900,AZ-104
```

From this ONE file, the import automatically:
1. Creates 1 M2 (Sarah Johnson)
2. Creates 7 unique M1s (Michael Chen, Emily Rodriguez, David Park, etc.)
3. Creates 128 CSAs with correct M1 assignments
4. Records all completion data

---

## 🔄 Re-importing / Updating Data

The import **replaces all data**, so it's perfect for:
- ✅ Adding new CSAs
- ✅ Updating completions
- ✅ Reorganizing structure

**Workflow:**
1. Edit your Excel sheet
2. Re-export to `organization.csv`
3. Run `npm run import-csv`
4. Refresh your browser

---

## ⚠️ Important Notes

### Qualifier Values
Must be **exactly** one of these (case-sensitive):
- `Apps`
- `Infrastructure`
- `Data`
- `CAI`

### Completed Certs Format
- Use **cert codes** (not names): `AZ-900`, not `Azure Fundamentals`
- Separate with **commas**: `AZ-900,AZ-204,AI-900`
- Excel may auto-add quotes on export - that's perfect!
- If a CSA has no completions, leave the cell empty

### Names Must Be Unique
- Each CSA must have a unique name
- M1 names must be unique
- M2 name should be unique (though you likely only have one)

---

## ✅ Verification

After import, verify at http://localhost:5173 (start servers first):

```bash
# Terminal 1
cd backend
npm run dev

# Terminal 2  
cd frontend
npm run dev

# Terminal 3 (optional - verify import)
.\verify-import.ps1
```

---

## 🎓 Pro Tips

### From Existing Tracking Sheet
If you already have a tracking sheet with CSAs and completions:

1. Add columns: `m2_name`, `m1_name`, `qualifier` (if missing)
2. Fill in M2/M1 names for each CSA
3. Combine all completed certs into one comma-separated list
4. Export to CSV

### Using Excel Formulas
```excel
# Generate completed_certs column from individual cert columns
=TEXTJOIN(",",TRUE,IF(E2="✓","AZ-900",""),IF(F2="✓","AZ-104",""),IF(G2="✓","AZ-204",""))
```

### Testing First
- Start with a small subset (5-10 CSAs)
- Verify the import works correctly
- Then import your full 128 CSAs

---

## 🆘 Troubleshooting

**Issue**: "M1 not found" warnings
- **Fix**: Make sure M1 names are spelled consistently across all rows

**Issue**: "Certification not found" warnings
- **Fix**: Check that cert codes in `completed_certs` match codes in `certifications.csv`

**Issue**: CSV parsing errors
- **Fix**: Make sure there are no extra commas, quotes are balanced

**Issue**: Wrong completions
- **Fix**: Check that `completed_certs` column has cert codes separated by commas only (no spaces after commas is fine, but be consistent)

---

## 📞 Need Help?

See also:
- [EXCEL-EXPORT-REFERENCE.md](EXCEL-EXPORT-REFERENCE.md) - Quick column reference
- [backend/data/templates/README.md](backend/data/templates/README.md) - Template examples
