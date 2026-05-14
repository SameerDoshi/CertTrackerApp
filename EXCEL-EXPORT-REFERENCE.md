# 📋 Excel Export Quick Reference

## What You Need: Just 1 Excel Sheet!

Create **one sheet** with all your organizational data:

### organization.csv Structure

| m2_name | m1_name | csa_name | qualifier | completed_certs |
|---------|---------|----------|-----------|-----------------|
| Sarah Johnson | Michael Chen | John Smith | Apps | AZ-900,AZ-204,AI-900 |
| Sarah Johnson | Michael Chen | Jane Doe | Infrastructure | AZ-900,AZ-104 |
| Sarah Johnson | Emily Rodriguez | Bob Wilson | Data | DP-900,DP-203 |

---

## Column Specifications

### 📌 m2_name
- **What**: Your M2 manager name
- **Example**: `Sarah Johnson`
- **Rules**: Same name for all CSAs (you likely only have 1 M2)

### 📌 m1_name
- **What**: M1 manager name
- **Example**: `Michael Chen`
- **Rules**: 
  - Each M1 appears multiple times (once per CSA reporting to them)
  - Must be unique across all M1s
  - Spelling must be consistent

### 📌 csa_name
- **What**: CSA full name
- **Example**: `John Smith`
- **Rules**:
  - Must be unique (no two CSAs with same name)
  - One row per CSA

### 📌 qualifier
- **What**: CSA's specialization
- **Must be exactly one of**:
  - `Apps`
  - `Infrastructure`
  - `Data`
  - `CAI`
- **Case-sensitive!** Use exact capitalization

### 📌 completed_certs
- **What**: Comma-separated list of cert codes CSA has completed
- **Example**: `AZ-900,AZ-204,AI-900`
- **Rules**:
  - Use cert **codes** (not names)
  - Separate with commas (no spaces needed)
  - Excel will auto-add quotes on export - that's perfect!
  - Leave empty if CSA has no completions

---

## 🚀 Quick Steps

### 1. Open Excel
Create a new workbook

### 2. Add Column Headers (Row 1)
```
A1: m2_name
B1: m1_name
C1: csa_name
D1: qualifier
E1: completed_certs
```

### 3. Fill in Your Data (Row 2+)

For each of your 128 CSAs, add a row:

```
Row 2:  Sarah Johnson | Michael Chen      | CSA Name 1 | Apps            | AZ-900,AZ-204
Row 3:  Sarah Johnson | Michael Chen      | CSA Name 2 | Infrastructure  | AZ-900,AZ-104,AZ-305
Row 4:  Sarah Johnson | Emily Rodriguez   | CSA Name 3 | Data            | DP-900,DP-203
Row 5:  Sarah Johnson | Emily Rodriguez   | CSA Name 4 | CAI             | AI-900,AI-102
...
Row 129: Sarah Johnson | Kevin Brown       | CSA Name 128| Apps           | AZ-900
```

### 4. Export to CSV

1. **File → Save As**
2. Choose **CSV (Comma delimited) (*.csv)**
3. Name it: `organization.csv`
4. Save to: `C:\src\certtracker\backend\data\templates\organization.csv`

### 5. Run Import

```bash
cd backend
npm run import-csv
```

---

## 📊 Example: Your Setup

**Your Data (128 CSAs, 7 M1s, 1 M2):**

| m2_name | m1_name | csa_name | qualifier | completed_certs |
|---------|---------|----------|-----------|-----------------|
| Sarah Johnson | Michael Chen | Alice Anderson | Apps | AZ-900,AZ-204,AZ-400 |
| Sarah Johnson | Michael Chen | Bob Brown | Apps | AZ-900 |
| Sarah Johnson | Michael Chen | Carol Carter | Infrastructure | AZ-900,AZ-104 |
| Sarah Johnson | Emily Rodriguez | David Davis | Data | DP-900,DP-203,PL-300 |
| Sarah Johnson | Emily Rodriguez | Emma Evans | CAI | AI-900,AI-102 |
| Sarah Johnson | David Park | Frank Foster | Apps | AZ-900,AZ-204 |
| ... (122 more rows) |

**After Import:**
- ✅ 1 M2: Sarah Johnson
- ✅ 7 M1s: Michael Chen, Emily Rodriguez, David Park, Jennifer Wilson, Robert Taylor, Amanda Martinez, Kevin Brown
- ✅ 128 CSAs distributed across M1s
- ✅ All completion records

**Time**: ~5 seconds ⚡

---

## 💡 Pro Tips

### Tip 1: Use Excel Formulas
If you have individual cert columns (checkboxes/✓), use TEXTJOIN to create `completed_certs`:

```excel
=TEXTJOIN(",",TRUE,IF(F2="✓","AZ-900",""),IF(G2="✓","AZ-104",""),IF(H2="✓","AZ-204",""))
```

### Tip 2: Fill Down M2/M1 Names
- Type M2 name in first row
- Select cell, drag down to auto-fill
- Same for M1 names (group CSAs by M1)

### Tip 3: Data Validation for Qualifiers
Create a dropdown in Excel:
1. Select qualifier column
2. Data → Data Validation
3. List: `Apps,Infrastructure,Data,CAI`
4. This prevents typos!

### Tip 4: Organize by M1
Group rows by M1 manager for easier maintenance:

```
# Michael Chen's team
Row 2:  Sarah Johnson | Michael Chen | CSA 1  | Apps | ...
Row 3:  Sarah Johnson | Michael Chen | CSA 2  | Apps | ...
Row 4:  Sarah Johnson | Michael Chen | CSA 3  | Infra| ...

# Emily Rodriguez's team
Row 5:  Sarah Johnson | Emily Rodriguez | CSA 4  | Data | ...
Row 6:  Sarah Johnson | Emily Rodriguez | CSA 5  | CAI  | ...
...
```

---

## ✅ Validation Checklist

Before exporting, verify:

- [ ] Column headers match exactly (case-sensitive)
- [ ] All 128 CSAs have unique names
- [ ] Qualifiers are exactly: `Apps`, `Infrastructure`, `Data`, or `CAI`
- [ ] M1 names are spelled consistently
- [ ] Completed certs use codes (AZ-900, not Azure Fundamentals)
- [ ] No extra commas or special characters
- [ ] All required columns are filled

---

## 🎯 Minimal Example (Test Import)

To test before importing all 128, create a small test file:

```csv
m2_name,m1_name,csa_name,qualifier,completed_certs
Sarah Johnson,Michael Chen,Test CSA 1,Apps,"AZ-900,AZ-204"
Sarah Johnson,Michael Chen,Test CSA 2,Infrastructure,"AZ-900,AZ-104"
Sarah Johnson,Emily Rodriguez,Test CSA 3,Data,"DP-900"
```

Save as `organization.csv`, run import, verify it works, then import your full 128!

---

## 📋 Don't Forget certifications.csv

You also need `certifications.csv` (no PII, can commit to git):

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

This file defines your certification catalog. Update it if you add new certs to track.

---

See [CSV-IMPORT-GUIDE.md](CSV-IMPORT-GUIDE.md) for complete documentation!
