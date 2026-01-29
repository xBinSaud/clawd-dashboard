# Clawd Command Center - Dashboard Starter
# ==========================================

$port = 8080
$dashboardPath = $PSScriptRoot

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   Clawd Command Center - Dashboard" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Change to dashboard directory
Set-Location $dashboardPath

# Check if Python is available
$python = Get-Command python -ErrorAction SilentlyContinue

if ($python) {
    Write-Host "Starting Dashboard on http://localhost:$port" -ForegroundColor Green
    Write-Host "Press Ctrl+C to stop" -ForegroundColor Yellow
    Write-Host ""
    
    # Open browser
    Start-Process "http://localhost:$port"
    
    # Start Python server
    python -m http.server $port
} else {
    # Try Node.js
    $npx = Get-Command npx -ErrorAction SilentlyContinue
    
    if ($npx) {
        Write-Host "Starting Dashboard on http://localhost:$port" -ForegroundColor Green
        Start-Process "http://localhost:$port"
        npx serve -l $port
    } else {
        Write-Host "Error: Python or Node.js required!" -ForegroundColor Red
        Write-Host "Install Python from https://python.org" -ForegroundColor Yellow
        Read-Host "Press Enter to exit"
    }
}
