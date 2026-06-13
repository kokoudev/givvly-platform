@echo off
REM Copy ProfilePage_consolidated.tsx to ProfilePage.tsx
setlocal
cd /d "%~dp0"
copy /Y "apps\frontend\src\pages\ProfilePage_consolidated.tsx" "apps\frontend\src\pages\ProfilePage.tsx"
if %errorlevel% equ 0 (
  echo SUCCESS: File copied
  exit /b 0
) else (
  echo FAILED: Could not copy file
  exit /b 1
)
