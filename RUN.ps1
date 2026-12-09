# ============================================================================
#   VEHICLE SERVICE BOOKING SYSTEM - AUTOMATIC SETUP & RUN
# ============================================================================

Write-Host ""
Write-Host "============================================================================" -ForegroundColor Green
Write-Host "  VSBS - Automatic Setup & Run Script" -ForegroundColor Green
Write-Host "============================================================================" -ForegroundColor Green
Write-Host ""

# Change to project directory
Set-Location -Path "C:\Users\intel\Desktop" -ErrorAction SilentlyContinue

# Check Node.js
Write-Host "[1/4] Checking Node.js installation..." -ForegroundColor Cyan
try {
    $nodeVersion = & node --version 2>&1
    Write-Host "[✓] Node.js found: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Node.js is not installed!" -ForegroundColor Red
    Write-Host "Please install Node.js from: https://nodejs.org/" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""

# Install dependencies
Write-Host "[2/4] Installing dependencies (npm install)..." -ForegroundColor Cyan
Write-Host "This may take 2-3 minutes on first run..." -ForegroundColor Yellow
Write-Host ""

npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] npm install failed!" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""
Write-Host "[✓] Dependencies installed successfully!" -ForegroundColor Green
Write-Host ""

# Create test database accounts
Write-Host "[3/4] Creating test database accounts..." -ForegroundColor Cyan
npm run seed 2>&1 | Out-Null

Write-Host "[✓] Setup complete!" -ForegroundColor Green
Write-Host ""

Write-Host "============================================================================" -ForegroundColor Green
Write-Host "  STARTING DEVELOPMENT SERVER..." -ForegroundColor Green
Write-Host "============================================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Server will start on: http://localhost:5000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Test Accounts:" -ForegroundColor Yellow
Write-Host "  Admin:  admin@vsbs.com / admin123" -ForegroundColor Yellow
Write-Host "  Staff:  staff1@vsbs.com / staff123" -ForegroundColor Yellow
Write-Host "  User:   user1@vsbs.com / user123" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""
Write-Host "============================================================================" -ForegroundColor Green
Write-Host ""

# Start the development server
npm run dev

Read-Host "Press Enter to exit"
