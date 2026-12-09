@echo off
REM ============================================================================
REM   MONGODB STARTUP HELPER FOR WINDOWS
REM ============================================================================

echo.
echo Checking MongoDB installation...
echo.

REM Check if mongod is in PATH
where mongod >nul 2>&1
if errorlevel 1 (
    echo MongoDB is not installed or not in PATH.
    echo.
    echo Options:
    echo 1. Install MongoDB Community Edition:
    echo    https://www.mongodb.com/try/download/community
    echo.
    echo 2. Use MongoDB Atlas (Cloud - Free):
    echo    https://www.mongodb.com/cloud/atlas
    echo.
    echo 3. Check if MongoDB is installed in custom location and add to PATH
    echo.
    pause
    exit /b 1
)

echo [✓] MongoDB found!
echo.
echo Starting MongoDB service...
echo.

REM Check if MongoDB service exists
sc query MongoDB >nul 2>&1
if errorlevel 0 (
    echo [✓] MongoDB service found, starting...
    net start MongoDB >nul 2>&1
    if errorlevel 0 (
        echo [✓] MongoDB service started successfully!
    ) else (
        echo [!] MongoDB service could not be started
    )
)

REM Try to start mongod directly
echo.
echo Starting mongod process...
start mongod --dbpath "C:\data\db"

echo.
echo [✓] MongoDB is starting...
echo.
echo MongoDB will be available at:
echo   Connection String: mongodb://localhost:27017/vsbs
echo.
echo Note: Keep this window open while using VSBS
echo.
pause
