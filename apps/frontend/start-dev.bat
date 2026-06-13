@echo off
chcp 65001 >nul
echo ============================================================
echo   GIVVLY Frontend - Demarrage
echo ============================================================
echo.
echo [INFO] Lancement du serveur de developpement Vite...
echo.
cd /d "%~dp0"
node node_modules\.bin\vite --port 5173 --host
pause
