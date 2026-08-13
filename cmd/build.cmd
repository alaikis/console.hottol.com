@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

:: HOTTOL Build Script (Windows / Jenkins safe)
:: Usage: cmd\build.cmd  (run from any directory)
:: Detects bun/npm/node, installs if missing, builds with bun (fallback to npm), verifies output.

:: Resolve project root from this script's location
set "SCRIPT_DIR=%~dp0"
cd /d "%SCRIPT_DIR%.."

echo ========================================
echo   HOTTOL Build
echo   Project: %CD%
echo ========================================
echo.

:: 1. Check Node.js
echo [1/6] Checking Node.js ...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo   [ERROR] node not found. Please install Node.js from: https://nodejs.org/
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version 2^>nul') do set NODE_VER=%%i
echo   node !NODE_VER!

:: 2. Check bun
echo.
echo [2/6] Checking bun ...
bun --version >nul 2>&1
if %errorlevel% neq 0 (
    echo   bun not found, installing ...
    powershell -Command "iwr -useb get.bun.sh | iex"
    if %errorlevel% neq 0 (
        echo   [WARN] bun install failed, will fall back to npm
    ) else (
        for /f "tokens=*" %%i in ('bun --version 2^>nul') do set BUN_VER=%%i
        echo   bun !BUN_VER! installed
    )
) else (
    for /f "tokens=*" %%i in ('bun --version 2^>nul') do set BUN_VER=%%i
    echo   bun !BUN_VER!
)

:: 3. Check npm
echo.
echo [3/6] Checking npm ...
for /f "tokens=*" %%i in ('npm --version 2^>nul') do set NPM_VER=%%i
echo   npm !NPM_VER!
if %errorlevel% neq 0 (
    echo   [ERROR] npm not found
    pause
    exit /b 1
)

:: 4. Check registry
echo.
echo [4/6] Checking registry ...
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

:: 5. Check dependencies
echo.
echo [5/6] Checking dependencies ...
set "DEPS_OK=1"
if not exist "node_modules\react" set "DEPS_OK=0"
if not exist "node_modules\antd" set "DEPS_OK=0"
if not exist "node_modules\webpack" set "DEPS_OK=0"
if !DEPS_OK! == 0 (
    echo   Missing dependencies, installing ...
    if defined BUN_VER (
        echo   Using bun install ...
        bun install
        if %errorlevel% neq 0 (
            echo   [WARN] bun install failed, trying npm ...
            npm install
            if %errorlevel% neq 0 (
                echo   [ERROR] npm install also failed
                pause
                exit /b 1
            )
        )
    ) else (
        echo   Using npm install ...
        npm install
        if %errorlevel% neq 0 (
            echo   [ERROR] npm install failed
            pause
            exit /b 1
        )
    )
    echo   Dependencies installed
) else (
    echo   Dependencies ready
)

:: 6. Build
echo.
echo [6/6] Building ...
set NODE_ENV=production
set BABEL_ENV=production
set DISABLE_ESLINT_PLUGIN=true
set NODE_OPTIONS=%NODE_OPTIONS% --max-old-space-size=4096

echo   node: !NODE_VER!
echo   npm:  !NPM_VER!
echo   bun:  !BUN_VER!
echo   NODE_ENV=!NODE_ENV!  BABEL_ENV=!BABEL_ENV!
echo.

:: Verify CRA build path
echo   CRA build path check:
node -e "process.env.NODE_ENV='production';process.env.BABEL_ENV='production';console.log('  appBuild:',require('./config/paths').appBuild)"
echo.

:: Try bun first, fallback to npm
set "BUILD_RC=1"
if defined BUN_VER (
    echo   Trying: bun run build ...
    bun run build
    set "BUILD_RC=%errorlevel%"
    if !BUILD_RC! neq 0 (
        echo   [WARN] bun build failed, trying npm ...
    )
)

if !BUILD_RC! neq 0 (
    echo   Trying: npm run build ...
    npm run build
    set "BUILD_RC=%errorlevel%"
)

echo.
if !BUILD_RC! neq 0 (
    echo   [ERROR] Build failed (exit code !BUILD_RC!)
    pause
    exit /b 1
)

:: 7. Verify build output
echo.
echo Verifying build output ...
if not exist "build\index.html" (
    echo   [ERROR] build\index.html not found
    echo   Build directory contents:
    dir build\ 2>nul
    echo   Possible causes: cwd mismatch, webpack crash, disk full
    pause
    exit /b 1
)
if not exist "build\static\js" (
    echo   [ERROR] build\static\js not found
    pause
    exit /b 1
)

for /f "tokens=*" %%f in ('dir /b build\static\js\*.js 2^>nul') do set JS_FILE=%%f
if not defined JS_FILE set JS_FILE=unknown

set FILE_COUNT=0
for /f "tokens=*" %%f in ('dir /s /b build\*.* 2^>nul') do set /a FILE_COUNT+=1

echo   build\index.html       OK (!FILE_COUNT! files total)
echo   build\static\js\!JS_FILE!  OK

echo.
echo ========================================
echo   Build complete
echo   Output: %CD%\build\
echo   Files: !FILE_COUNT!
echo ========================================