@echo off
REM ============================================================================
REM   VSBS - AUTO START WITH PORT FIX
REM ============================================================================

echo.
echo ============================================================================
echo   VSBS - Vehicle Service Booking System
echo   Automatic Startup with Port Fixing
echo ============================================================================
echo.

cd /d C:\Users\intel\Desktop

echo [1/4] Fixing port 5000 (killing any existing process)...
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr :5000 ^| findstr LISTENING') do (
    echo       Killing process %%a...
    taskkill /PID %%a /F >nul 2>&1
)

timeout /t 2 /nobreak

echo [✓] Port 5000 cleared
echo.

echo [2/4] Checking Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js not found!
    pause
    exit /b 1
)
echo [✓] Node.js found
echo.

echo [3/4] Checking dependencies...
if not exist node_modules (
    echo Installing dependencies...
    call npm install
)
echo [✓] Dependencies ready
echo.

echo [4/4] Starting VSBS Server...
echo.
echo ============================================================================
echo.

call npm run dev

pause
