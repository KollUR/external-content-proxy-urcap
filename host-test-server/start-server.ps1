# Test External Server - PowerShell Start Script

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   Starting Test External Server" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
$nodeExists = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeExists) {
    Write-Host "[ERROR] Node.js is not installed or not in PATH" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install Node.js from: https://nodejs.org/" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Alternatively, you can use Python:" -ForegroundColor Yellow
    Write-Host "  python -m http.server 3000 --bind 0.0.0.0" -ForegroundColor White
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

# Get network interfaces to display
$networkInfo = Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike "127.*" }
Write-Host "Your network IP addresses:" -ForegroundColor Green
foreach ($ip in $networkInfo) {
    Write-Host "  - $($ip.IPAddress)" -ForegroundColor White
}
Write-Host ""

Write-Host "Starting server on port 3000..." -ForegroundColor Green
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

# Start the server
node server.js

