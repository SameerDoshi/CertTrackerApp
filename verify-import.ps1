# Quick Verification Script
# Run this after CSV import to verify your data

Write-Host "`n🔍 Verifying CSV Import...`n" -ForegroundColor Cyan

# Check if backend server is running
try {
    $health = Invoke-RestMethod -Uri "http://localhost:3000/api/health" -Method GET
    Write-Host "✓ Backend server is running" -ForegroundColor Green
} catch {
    Write-Host "❌ Backend server is not running" -ForegroundColor Red
    Write-Host "   Start it with: cd backend; npm run dev" -ForegroundColor Yellow
    exit 1
}

# Get dashboard overview
Write-Host "`n📊 Dashboard Overview:" -ForegroundColor Cyan
try {
    $dashboard = Invoke-RestMethod -Uri "http://localhost:3000/api/analytics/dashboard" -Method GET
    
    Write-Host "   M2 Managers:    $($dashboard.totalM2s)" -ForegroundColor White
    Write-Host "   M1 Managers:    $($dashboard.totalM1s)" -ForegroundColor White
    Write-Host "   CSAs:           $($dashboard.totalCSAs)" -ForegroundColor White
    Write-Host "   Certifications: $($dashboard.totalCertifications)" -ForegroundColor White
    
    $overallPct = [math]::Round($dashboard.overallCompletion, 1)
    Write-Host "   Overall Completion: $overallPct%" -ForegroundColor $(if ($overallPct -ge 70) { "Green" } elseif ($overallPct -ge 40) { "Yellow" } else { "Red" })
} catch {
    Write-Host "❌ Failed to get dashboard data" -ForegroundColor Red
    Write-Host "   Error: $_" -ForegroundColor Red
}

# Get M1 breakdown
Write-Host "`n📋 M1 Manager Breakdown:" -ForegroundColor Cyan
try {
    $dashboard = Invoke-RestMethod -Uri "http://localhost:3000/api/analytics/dashboard" -Method GET
    
    foreach ($m2 in $dashboard.m2s) {
        foreach ($m1 in $m2.m1s) {
            $csaCount = $m1.csas.Count
            $completion = [math]::Round($m1.completion, 1)
            $color = if ($completion -ge 70) { "Green" } elseif ($completion -ge 40) { "Yellow" } else { "Red" }
            Write-Host "   $($m1.name): $csaCount CSAs, $completion% complete" -ForegroundColor $color
        }
    }
} catch {
    Write-Host "❌ Failed to get M1 data" -ForegroundColor Red
}

# Get CSA by qualifier breakdown
Write-Host "`n👥 CSA Breakdown by Qualifier:" -ForegroundColor Cyan
try {
    $csaResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/csas" -Method GET
    
    $byQualifier = $csaResponse.csas | Group-Object -Property qualifier
    
    foreach ($group in $byQualifier) {
        Write-Host "   $($group.Name): $($group.Count) CSAs" -ForegroundColor White
    }
} catch {
    Write-Host "❌ Failed to get CSA data" -ForegroundColor Red
}

# Get certification completion
Write-Host "`n🎓 Top Certifications:" -ForegroundColor Cyan
try {
    $certResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/analytics/certifications" -Method GET
    
    $topCerts = $certResponse.certifications | Sort-Object -Property completionPercentage -Descending | Select-Object -First 5
    
    foreach ($cert in $topCerts) {
        $pct = [math]::Round($cert.completionPercentage, 1)
        $color = if ($pct -ge 70) { "Green" } elseif ($pct -ge 40) { "Yellow" } else { "Red" }
        Write-Host "   $($cert.code) - $($cert.name): $pct% ($($cert.completedCount)/$($cert.applicableCount))" -ForegroundColor $color
    }
} catch {
    Write-Host "❌ Failed to get certification data" -ForegroundColor Red
}

Write-Host "`n✅ Verification Complete!" -ForegroundColor Green
Write-Host "   View full dashboard at: http://localhost:5173`n" -ForegroundColor Cyan
