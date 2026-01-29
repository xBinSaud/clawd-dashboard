@echo off
echo ========================================
echo   Clawd Dashboard - Remote Access
echo ========================================
echo.

cd /d "%~dp0"

:: Start local server first
echo Starting local server...
start /min python -m http.server 8080

:: Wait for server to start
timeout /t 2 /nobreak > nul

:: Start Cloudflare Tunnel
echo.
echo Starting Cloudflare Tunnel...
echo.
echo ====================================
echo   Copy the URL below to access
echo   the Dashboard from anywhere!
echo ====================================
echo.

cloudflared tunnel --url http://localhost:8080

pause
