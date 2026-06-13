@echo off
REM Verification Script - Windows Batch

echo.
echo ==================================================
echo  🔍 VERIFICATION SCRIPT - Givvly Platform
echo ==================================================
echo.

cd /d "%~dp0"

echo Checking Node.js...
node --version

echo.
echo Running verification...
node verify-all.js

if %errorlevel% equ 0 (
    echo.
    echo ==================================================
    echo  ✅ Verification Complete!
    echo ==================================================
    echo.
) else (
    echo.
    echo ==================================================
    echo  ⚠️ Some files are missing!
    echo ==================================================
    echo.
)

pause
