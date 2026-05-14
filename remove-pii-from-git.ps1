# Remove PII files from git tracking
# Run this once to remove CSV files from git history

Write-Host "🔒 Removing PII files from git tracking...`n" -ForegroundColor Cyan

# Check if we're in a git repository
if (!(Test-Path .git)) {
    Write-Host "❌ Not in a git repository. No action needed." -ForegroundColor Yellow
    exit 0
}

# Remove CSV files from git tracking (but keep them locally)
Write-Host "Removing PII files from git index..." -ForegroundColor White
git rm --cached backend/data/templates/organization.csv 2>$null
git rm --cached backend/data/templates/m2.csv 2>$null
git rm --cached backend/data/templates/m1.csv 2>$null
git rm --cached backend/data/templates/csa.csv 2>$null
git rm --cached backend/data/templates/completions.csv 2>$null

Write-Host "Removing database files from git index..." -ForegroundColor White
git rm --cached backend/*.db 2>$null
git rm --cached *.db 2>$null

Write-Host "`n✅ Done! PII files removed from git tracking." -ForegroundColor Green
Write-Host "`nFiles are still on your local disk but won't be committed." -ForegroundColor Cyan
Write-Host "`nNext steps:" -ForegroundColor Yellow
Write-Host "  1. Review changes: git status" -ForegroundColor White
Write-Host "  2. Commit the .gitignore update: git add .gitignore && git commit -m 'chore: exclude PII from git'" -ForegroundColor White
Write-Host "  3. If files were already pushed, consider using 'git filter-branch' or 'BFG Repo-Cleaner' to remove from history`n" -ForegroundColor White
