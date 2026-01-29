@echo off
echo ========================================
echo   Clawd Command Center - Dashboard
echo ========================================
echo.

cd /d "%~dp0"

:: Check if Python is available
python --version >nul 2>&1
if %errorlevel% == 0 (
    echo Starting Dashboard on http://localhost:8080
    echo.
    echo Press Ctrl+C to stop
    echo.
    start "" http://localhost:8080
    python -m http.server 8080
) else (
    :: Try with Node.js
    npx --version >nul 2>&1
    if %errorlevel% == 0 (
        echo Starting Dashboard on http://localhost:8080
        echo.
        start "" http://localhost:8080
        npx serve -l 8080
    ) else (
        echo Error: Python or Node.js required
        echo Install Python from python.org
        pause
    )
)
