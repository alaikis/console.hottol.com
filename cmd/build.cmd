@echo off
setlocal enabledelayedexpansion

:: HOTTOL Build Script (Windows / Jenkins safe)
:: Usage: cmd\build.cmd  (run from any directory)
:: Changes to project root before building so CRA resolves paths correctly.

:: Resolve project root from this script's location
set "SCRIPT_DIR=%~dp0"
cd /d "%SCRIPT_DIR%.."

echo ========================================
echo   HOTTOL Build (bun)
echo   Project: %CD%
echo ========================================
echo.

:: 1. Check bun
echo [1/4] Checking bun ...
bun --version >nul 2>&1
if %errorlevel% neq 0 (
    echo   Installing bun ...
    powershell -Command "iwr -useb get.bun.sh | iex"
    if %errorlevel% neq 0 (
        echo [ERROR] bun install failed. Visit https://bun.sh
        exit /b 1
    )
    echo   bun installed OK
) else (
    for /f "tokens=*" %%i in ('bun --version 2^>nul') do set BUN_VER=%%i
    echo   bun !BUN_VER!
)

:: 2. Check registry
echo.
echo [2/4] Checking registry ...
for /f "tokens=*" %%i in ('npm config get registry 2^>nul') do set CUR_REG=%%i
echo   Current: !CUR_REG!
set "IS_CN=0"
if "!CUR_REG!"=="https://registry.npmmirror.com/" set "IS_CN=1"
if "!CUR_REG!"=="https://registry.npmmirror.com" set "IS_CN=1"
if !IS_CN! == 0 (
    echo   Switching to npmmirror ...
    npm config set registry https://registry.npmmirror.com/
) else (
    echo   China registry OK
)

:: 3. Check deps
echo.
echo [3/4] Checking dependencies ...
set "DEPS_OK=1"
if not exist "node_modules\react" set "DEPS_OK=0"
if not exist "node_modules\antd" set "DEPS_OK=0"
if not exist "node_modules\webpack" set "DEPS_OK=0"
if !DEPS_OK! == 0 (
    echo   Installing dependencies ...
    bun install
    if %errorlevel% neq 0 (
        echo [ERROR] bun install failed
        exit /b 1
    )
) else (
    echo   Dependencies ready
)

:: 4. Build
echo.
echo [4/4] Building ...
set NODE_ENV=production
set BABEL_ENV=production
bun run build
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Build failed (exit code %errorlevel%)
    exit /b 1
)

:: 5. Verify build output
echo.
echo Verifying build output ...
if not exist "build\index.html" (
    echo [ERROR] build\index.html not found at: %CD%\build\index.html
    exit /b 1
)
if not exist "build\static\js" (
    echo [ERROR] build\static\js not found at: %CD%\build\static\js
    exit /b 1
)
for /f "tokens=*" %%f in ('dir /b build\static\js\*.js 2^>nul') do set JS_FILE=%%f
if not defined JS_FILE (
    echo [ERROR] No JS bundle found in build\static\js\
    exit /b 1
)
echo   build\index.html       OK
echo   build\static\js\!JS_FILE!  OK

echo.
echo ========================================
echo   Build complete
echo   Output: %CD%\build\
echo ========================================
exit /b 0
