@echo off
REM ============================================================================
REM   FIX PORT 5000 - EADDRINUSE ERROR
REM ============================================================================

echo.
echo ============================================================================
echo   Fixing "EADDRINUSE: address already in use :::5000" Error
echo ============================================================================
echo.

echo [Step 1] Finding process using port 5000...
netstat -ano | findstr :5000

echo.
echo [Step 2] Extracting PID...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5000') do set PID=%%a

if "%PID%"=="" (
    echo.
    echo [!] No process found on port 5000
    echo [✓] Port is free! You can start the server now.
    echo.
    pause
    exit /b 0
)

echo.
echo [Step 3] Killing process with PID: %PID%
taskkill /PID %PID% /F

echo.
echo [Step 4] Verifying port is free...
timeout /t 2 /nobreak
netstat -ano | findstr :5000

if errorlevel 1 (
    echo.
    echo [✓] SUCCESS! Port 5000 is now free
    echo.
    echo Next, run:
    echo   npm run dev
    echo.
) else (
    echo.
    echo [!] Process still using port 5000
    echo Try alternative: Edit .env and change PORT=3000
    echo.
)

pause
