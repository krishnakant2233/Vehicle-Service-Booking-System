@echo off
REM ============================================================================
REM   VEHICLE SERVICE BOOKING SYSTEM - COMPLETE AUTO SETUP
REM ============================================================================

echo.
echo ============================================================================
echo   VSBS - Automatic Setup, Database & Server Launch
echo ============================================================================
echo.

cd /d C:\Users\intel\Desktop

REM Step 1: Check Node.js
echo [1/5] Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo.
    echo ERROR: Node.js not installed!
    echo Download: https://nodejs.org/
    pause
    exit /b 1
)
echo [✓] Node.js ready
echo.

REM Step 2: Check/Start MongoDB
echo [2/5] Checking MongoDB...
tasklist | find /i "mongod.exe" >nul 2>&1
if errorlevel 1 (
    echo [!] MongoDB not running - starting...
    if exist "C:\Program Files\MongoDB\Server\*\bin\mongod.exe" (
        for /d %%D in (C:\Program Files\MongoDB\Server\*) do (
            start /B "MongoDB" "%%D\bin\mongod.exe" --dbpath=%AppData%\MongoDB\db
            timeout /t 2 /nobreak
            echo [✓] MongoDB started
        )
    ) else (
        echo [!] MongoDB installation not found
        echo You can install from: https://www.mongodb.com/try/download/community
        echo Or use MongoDB Atlas (free cloud): https://www.mongodb.com/cloud/atlas
        echo.
        echo Continuing without database...
    )
) else (
    echo [✓] MongoDB already running
)
echo.

REM Step 3: Install dependencies
echo [3/5] Installing dependencies...
call npm install >nul 2>&1
if errorlevel 1 (
    echo.
    echo ERROR: npm install failed!
    pause
    exit /b 1
)
echo [✓] All dependencies installed
echo.

REM Step 4: Seed database
echo [4/5] Creating test accounts...
call npm run seed >nul 2>&1
echo [✓] Test accounts ready
echo.

REM Step 5: Start server
echo [5/5] Starting server...
echo.
echo ============================================================================
echo   ✓ VSBS Server Starting
echo ============================================================================
echo.
echo   URL: http://localhost:5000
echo   Home: http://localhost:5000/index.html
echo.
echo   Test Accounts:
echo   - Admin:  admin@vsbs.com / admin123
echo   - Staff:  staff1@vsbs.com / staff123  
echo   - User:   user1@vsbs.com / user123
echo.
echo   Stop server: Press Ctrl+C
echo.
echo ============================================================================
echo.

call npm run dev
pause
