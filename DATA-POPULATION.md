# Data Population Guide

## Quick Start

### Option 1: Use Sample Data (Recommended for Testing)
```bash
cd backend
npm run init-db    # Creates database with sample data
```

### Option 2: Add More Sample Data
```bash
cd backend
npm run add-data   # Adds additional CSAs and certifications
```

### Option 3: Customize the Data Scripts

Edit these files to add your own data:
- `backend/src/scripts/initDatabase.js` - Initial data setup
- `backend/src/scripts/addMoreData.js` - Additional data (customize this!)

## Using the REST API

The backend API runs on http://localhost:3000 with these endpoints:

### Create a new M2
```powershell
$body = @{name="Jane Smith"} | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/m2s" -Method POST -Body $body -ContentType "application/json"
```

### Create a new M1
```powershell
$body = @{name="Tom Wilson"; m2Id=1} | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/m1s" -Method POST -Body $body -ContentType "application/json"
```

### Create a new CSA
```powershell
$body = @{
  name="Alice Johnson"
  qualifier="Apps"
  m1Id=1
} | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/csas" -Method POST -Body $body -ContentType "application/json"
```

### Create a new Certification
```powershell
# Shared certification (applies to all)
$body = @{
  code="AZ-500"
  name="Azure Security Engineer"
  qualifiers=@()  # Empty = shared
} | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/certifications" -Method POST -Body $body -ContentType "application/json"

# Qualifier-specific certification
$body = @{
  code="AZ-305"
  name="Azure Solutions Architect"
  qualifiers=@("Infrastructure")
} | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/certifications" -Method POST -Body $body -ContentType "application/json"
```

### Mark CSA as Completing a Certification
```powershell
# CSA ID 1 completes Certification ID 5
Invoke-RestMethod -Uri "http://localhost:3000/api/csas/1/certifications/5" -Method POST
```

### Remove a Certification from CSA
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/csas/1/certifications/5" -Method DELETE
```

## Available Qualifiers

Use these exact values when creating CSAs:
- `Apps` - Application Development
- `Infrastructure` - Infrastructure
- `Data` - Data & Analytics
- `CAI` - Conversational AI

## Viewing Data

### Get All CSAs
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/csas" -Method GET
```

### Get All Certifications
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/certifications" -Method GET
```

### Get Dashboard Analytics
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/analytics/dashboard" -Method GET
```

### Get CSA Details with Completion
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/analytics/csa/1" -Method GET
```

## Tips

1. **Start Fresh**: Delete `backend/certtracker.db` and run `npm run init-db` to reset
2. **Add Incrementally**: Use `npm run add-data` after init-db for more sample data
3. **Customize**: Edit `addMoreData.js` to add your specific org structure
4. **API Testing**: Use Postman, Insomnia, or PowerShell to test API endpoints
5. **Check Frontend**: Visit http://localhost:5173 to see data visualized

## Example: Bulk Import

Create a custom script based on `addMoreData.js`:

```javascript
// Import from CSV or JSON
const csaData = [
  {name: "Person 1", qualifier: "Apps", m1Id: 1},
  {name: "Person 2", qualifier: "Data", m1Id: 2},
  // ... more data
];

for (const csa of csaData) {
  await csaRepo.create(csa.name, csa.qualifier, csa.m1Id);
}
```
