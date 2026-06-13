@echo off
setlocal enabledelayedexpansion

set "source=apps\frontend\src\pages\ProfilePage_consolidated.tsx"
set "target=apps\frontend\src\pages\ProfilePage.tsx"

if exist "%source%" (
    echo Copying %source% to %target%...
    copy /Y "%source%" "%target%"
    if !errorlevel! equ 0 (
        echo SUCCESS: ProfilePage.tsx has been fixed!
        exit /b 0
    ) else (
        echo ERROR: Failed to copy file
        exit /b 1
    )
) else (
    echo ERROR: Source file not found: %source%
    exit /b 1
)
