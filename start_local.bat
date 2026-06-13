@echo off
echo ============================================================
echo   GIVVLY Platform - Demarrage en Local
echo ============================================================
echo.

REM Check prerequisites
echo [1/5] Verification des prerequisites...

where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERREUR] Node.js n'est pas installe!
    echo Telechargez-le sur https://nodejs.org/
    pause
    exit /b 1
)

where pnpm >nul 2>&1
if %errorlevel% neq 0 (
    echo [INFO] pnpm n'est pas installe, installation...
    npm install -g pnpm
)

echo [OK] Node.js: %node --version%
echo [OK] pnpm installe
echo.

REM Install dependencies
echo [2/5] Installation des dependances...
cd /d "%~dp0"

echo Installation backend...
cd apps\backend
call pnpm install
if %errorlevel% neq 0 (
    echo [ERREUR] Echec installation backend
    pause
    exit /b 1
)

cd ..\..
echo Installation frontend...
cd apps\frontend
call pnpm install
if %errorlevel% neq 0 (
    echo [ERREUR] Echec installation frontend
    pause
    exit /b 1
)

cd ..\..
echo Installation admin...
cd apps\admin
call pnpm install
if %errorlevel% neq 0 (
    echo [ERREUR] Echec installation admin
    pause
    exit /b 1
)

cd ..\..
echo [OK] Dependances installees
echo.

REM Setup database
echo [3/5] Configuration de la base de donnees...
echo Assurez-vous que MySQL est demarre sur localhost:3306
echo Identifiants: root / root
echo.
echo Si la base n'existe pas, executez:
echo   CREATE DATABASE givvly_crowdfunding;
echo.
pause

REM Run migrations
echo [4/5] Execution des migrations...
cd apps\backend
call pnpm migrate
if %errorlevel% neq 0 (
    echo [ATTENTION] Erreur migration, verifiez MySQL
)
cd ..\..
echo.

REM Start services
echo [5/5] Demarrage des services...
echo.
echo ============================================================
echo   SERVICES EN COURS D'EXECUTION
echo ============================================================
echo   Backend:  http://localhost:3333
echo   Frontend: http://localhost:5173
echo   Admin:    http://localhost:3002
echo ============================================================
echo.
echo   IDENTIFIANTS ADMIN:
echo   Email: admin@givvly.com
echo   Mot de passe: admin123
echo ============================================================
echo.
echo Appuyez sur CTRL+C pour arreter tous les services
echo.

REM Start all services in parallel
start "GIVVLY Backend" cmd /k "cd apps\backend && pnpm dev"
timeout /t 3 /nobreak >nul

start "GIVVLY Frontend" cmd /k "cd apps\frontend && pnpm dev"
timeout /t 3 /nobreak >nul

start "GIVVLY Admin" cmd /k "cd apps\admin && pnpm dev"

echo.
echo [OK] Tous les services sont demarres!
echo.
echo Accédez à:
echo   - Frontend: http://localhost:5173
echo   - Admin:    http://localhost:3002
echo   - API:      http://localhost:3333
echo.

pause
