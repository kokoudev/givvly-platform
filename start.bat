@echo off
chcp 65001 >nul
echo ============================================================
echo   GIVVLY Platform - Demarrage en Local
echo ============================================================
echo.
echo [INFO] Lancement des serveurs...
echo.

REM Backend
echo [1/3] Backend (port 3333)...
start "GIVVLY Backend" cmd /k "cd /d %~dp0apps\backend && node server.js"
timeout /t 3 /nobreak >nul

REM Admin
echo [2/3] Admin Panel (port 3002)...
start "GIVVLY Admin" cmd /k "cd /d %~dp0apps\admin && npm run dev"
timeout /t 2 /nobreak >nul

REM Frontend
echo [3/3] Frontend (port 5173)...
start "GIVVLY Frontend" cmd /k "cd /d %~dp0apps\frontend && npm run dev"

echo.
echo ============================================================
echo   SERVEURS DEMARRES AVEC SUCCES
echo ============================================================
echo.
echo   Frontend (public): http://localhost:5173
echo   Admin Panel:       http://localhost:3002
echo   Backend API:       http://localhost:3333
echo.
echo   IDENTIFIANTS ADMIN:
echo   Email: admin@givvly.com
echo   Mot de passe: admin123
echo.
echo ============================================================
echo.
echo Appuyez sur Entrée pour quitter...
pause >nul
