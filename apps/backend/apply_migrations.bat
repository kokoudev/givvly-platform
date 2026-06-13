@echo off
REM Script to apply migrations on Windows

echo.
echo ==================================================
echo  🚀 Applying Database Migrations...
echo ==================================================
echo.

cd /d "%~dp0"

echo Checking Node.js installation...
node --version

echo.
echo Running migrations...
echo.

node ace migration:run

if %errorlevel% equ 0 (
    echo.
    echo ==================================================
    echo  ✅ Migrations Applied Successfully!
    echo ==================================================
    echo.
    pause
) else (
    echo.
    echo ==================================================
    echo  ❌ Migration Failed!
    echo ==================================================
    echo.
    pause
)
