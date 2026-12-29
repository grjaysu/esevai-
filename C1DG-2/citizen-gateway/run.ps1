# Citizen Gateway UPDATED VERSION 3 - Tamil full translation + Seat Booking
# In PowerShell, inside this folder:  .\run.ps1
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

Write-Host "=== Citizen Gateway UPDATED VERSION 3 ===" -ForegroundColor Green
Write-Host "Folder: $PSScriptRoot"

# Make sure this is really the updated folder (not an old copy)
foreach ($f in @("app.py","translate.py","seat_booking.py","static\app.js","templates\index.html")) {
    if (-not (Test-Path $f)) {
        Write-Host "ERROR: $f not found. This is NOT the updated folder. Extract citizen-gateway-enhanced-updated.zip and run from inside its C1DG-2\citizen-gateway folder." -ForegroundColor Red
        Read-Host "Press Enter to close"; exit 1
    }
}

$python = Get-Command python -ErrorAction SilentlyContinue
if (-not $python) { $python = Get-Command py -ErrorAction SilentlyContinue }
if (-not $python) {
    Write-Host "Python not found. Install it from https://www.python.org/downloads/ and tick 'Add Python to PATH'." -ForegroundColor Yellow
    Read-Host "Press Enter to close"; exit 1
}

if (-not (Test-Path "venv\Scripts\python.exe")) {
    Write-Host "First run: creating venv and installing..." -ForegroundColor Cyan
    & $python.Source -m venv venv
    & "venv\Scripts\python.exe" -m pip install --upgrade pip
    & "venv\Scripts\python.exe" -m pip install -r requirements.txt
} else {
    # Old venv may not have the new translation package
    & "venv\Scripts\python.exe" -c "import deep_translator, flask" 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Installing new packages (deep-translator)..." -ForegroundColor Cyan
        & "venv\Scripts\python.exe" -m pip install -r requirements.txt
    }
}

# Stop any OLD server still running on port 5000 (old page bug)
$old = Get-NetTCPConnection -LocalPort 5000 -State Listen -ErrorAction SilentlyContinue
if ($old) {
    Write-Host "Stopping old server on port 5000..." -ForegroundColor Yellow
    $old.OwningProcess | Select-Object -Unique | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }
    Start-Sleep -Seconds 2
}

Write-Host "Starting UPDATED site: http://127.0.0.1:5000  (Ctrl+C to stop)" -ForegroundColor Cyan
Write-Host "In the browser, press Ctrl+Shift+R once to clear the old page." -ForegroundColor Cyan
Start-Job { Start-Sleep -Seconds 4; Start-Process "http://127.0.0.1:5000/?v=5#schemes" } | Out-Null
& "venv\Scripts\python.exe" app.py
