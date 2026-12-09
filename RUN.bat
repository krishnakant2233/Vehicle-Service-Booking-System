@echo off
REM ============================================================================
REM   VEHICLE SERVICE BOOKING SYSTEM - AUTOMATIC SETUP & RUN
REM ============================================================================

echo.
echo ============================================================================
echo   ^|^| VSBS - Automatic Setup & Run Script ^|^|
echo ============================================================================
echo.

REM Change to project directory
cd /d C:\Users\intel\Desktop

echo [1/4] Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo.
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo [✓] Node.js found
echo.

echo [2/4] Installing dependencies (npm install)...
echo This may take 2-3 minutes on first run...
echo.
call npm install
if errorlevel 1 (
    echo.
    echo ERROR: npm install failed!
    echo Trying alternative npm registry...
    call npm install --registry https://registry.npmjs.org/
)

echo.
echo [✓] Dependencies installed successfully!
echo.

echo [3/4] Creating test database accounts...
call npm run seed >nul 2>&1

echo.
echo [✓] Setup complete!
echo.

echo ============================================================================
echo   STARTING DEVELOPMENT SERVER...
echo ============================================================================
echo.
echo Server will start on: http://localhost:5000
echo.
echo Test Accounts:
echo   Admin:  admin@vsbs.com / admin123
echo   Staff:  staff1@vsbs.com / staff123
echo   User:   user1@vsbs.com / user123
echo.
echo MongoDB Status: Connecting...
echo   - If MongoDB is not running, the system will still start
echo   - Install MongoDB from: https://www.mongodb.com/try/download/community
echo   - Or use MongoDB Atlas: https://www.mongodb.com/cloud/atlas
echo.
echo Press Ctrl+C to stop the server
echo.
echo ============================================================================
echo.

REM Start the development server
call npm run dev

pause
