@echo off
title Test External Server
echo.
echo ========================================
echo   Starting Test External Server
echo ========================================
echo.

:: Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed or not in PATH
    echo.
    echo Please install Node.js from: https://nodejs.org/
    echo.
    echo Alternatively, you can use Python:
    echo   python -m http.server 3000 --bind 0.0.0.0
    echo.
    pause
    exit /b 1
)

echo Starting server on port 3000...
echo.
echo Press Ctrl+C to stop the server
echo.

node server.js

pause

