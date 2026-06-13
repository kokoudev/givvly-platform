@echo off
chcp 65001 >nul
echo ============================================================
echo   GIVVLY Platform - Migration Base de Donnees
echo ============================================================
echo.

REM Vérifier si MySQL est installé
where mysql >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERREUR] MySQL n'est pas installe ou n'est pas dans le PATH
    echo.
    echo Installez MySQL ou MariaDB puis ajoutez-le au PATH
    echo Ou modifiez ce script avec le chemin complet vers mysql.exe
    echo.
    pause
    exit /b 1
)

echo [INFO] MySQL detecte
echo.

REM Parametres de connexion
set MYSQL_USER=root
set MYSQL_PASS=root
set MYSQL_HOST=localhost
set MYSQL_PORT=3306
set DB_NAME=givvly_crowdfunding
set SQL_FILE=DATABASE_SETUP.sql

echo ============================================================
echo   Parametres de connexion
echo ============================================================
echo   Host: %MYSQL_HOST%:%MYSQL_PORT%
echo   User: %MYSQL_USER%
echo   Database: %DB_NAME%
echo   Fichier SQL: %SQL_FILE%
echo ============================================================
echo.

echo [ETAPE 1/3] Creation de la base de donnees...
mysql -u%MYSQL_USER% -p%MYSQL_PASS% -h%MYSQL_HOST% -P%MYSQL_PORT% -e "CREATE DATABASE IF NOT EXISTS %DB_NAME% CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
if %errorlevel% neq 0 (
    echo [ERREUR] Echec de creation de la base de donnees
    pause
    exit /b 1
)
echo [OK] Base de donnees creee ou existe deja
echo.

echo [ETAPE 2/3] Execution du script de migration...
mysql -u%MYSQL_USER% -p%MYSQL_PASS% -h%MYSQL_HOST% -P%MYSQL_PORT% %DB_NAME% < %SQL_FILE%
if %errorlevel% neq 0 (
    echo [ERREUR] Echec de la migration
    pause
    exit /b 1
)
echo [OK] Migration executee avec succes
echo.

echo [ETAPE 3/3] Verification des tables...
echo.
echo Tables creees:
mysql -u%MYSQL_USER% -p%MYSQL_PASS% -h%MYSQL_HOST% -P%MYSQL_PORT% %DB_NAME% -e "SHOW TABLES;"
echo.

echo ============================================================
echo   MIGRATION TERMINEE AVEC SUCCES
echo ============================================================
echo.
echo   Base de donnees: %DB_NAME%
echo   Tables: 12 tables creees
echo   Donnees de test: inserees
echo.
echo   COMPTE ADMIN:
echo   Email: admin@givvly.com
echo   Mot de passe: admin123
echo.
echo   Vous pouvez maintenant lancer les serveurs:
echo   - Backend: http://localhost:3333
echo   - Admin:   http://localhost:3002
echo   - Frontend: http://localhost:5173
echo.
echo ============================================================
pause
