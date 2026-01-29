# Clawd Dashboard - Remote Access
# ================================

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   Clawd Dashboard - Remote Access" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$dashboardPath = $PSScriptRoot
Set-Location $dashboardPath

# Start local server
Write-Host "Starting local server..." -ForegroundColor Yellow
$serverJob = Start-Job -ScriptBlock {
    Set-Location $using:dashboardPath
    python -m http.server 8080
}

Start-Sleep -Seconds 2

Write-Host ""
Write-Host "Local server running on http://localhost:8080" -ForegroundColor Green
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   Starting Cloudflare Tunnel..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Copy the trycloudflare.com URL to access" -ForegroundColor Yellow
Write-Host "the Dashboard from your phone!" -ForegroundColor Yellow
Write-Host ""

# Start Cloudflare Tunnel
cloudflared tunnel --url http://localhost:8080

# Cleanup
Stop-Job $serverJob
Remove-Job $serverJob
