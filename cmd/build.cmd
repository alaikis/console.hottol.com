@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

:: HOTTOL Build Script (Windows / Jenkins safe, Memory Optimized)
:: Usage: cmd\build.cmd  (run from any directory)

:: Resolve project root
set "SCRIPT_DIR=%~dp0"
cd /d "%SCRIPT_DIR%.."

echo ========================================
echo   HOTTOL Build (Memory Optimized)
echo   Project: %CD%
echo ========================================
echo.

:: 1. Check Node.js
echo [1/5] Checking Node.js ...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo   [ERROR] node not found
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version 2^>nul') do set NODE_VER=%%i
echo   node !NODE_VER!

:: 2. Check pnpm
echo.
echo [2/5] Checking pnpm ...
pnpm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo   pnpm not found, installing ...
    npm install -g pnpm --registry=https://registry.npmmirror.com >nul 2>&1
    if %errorlevel% equ 0 (
        for /f "tokens=*" %%i in ('pnpm --version 2^>nul') do set PNPM_VER=%%i
        echo   pnpm !PNPM_VER! installed
        set PNPM_CMD=pnpm
    ) else (
        echo   [WARN] pnpm install failed, using npm
        set PNPM_CMD=npm
    )
) else (
    for /f "tokens=*" %%i in ('pnpm --version 2^>nul') do set PNPM_VER=%%i
    echo   pnpm !PNPM_VER!
    set PNPM_CMD=pnpm
)

:: 3. Check npm
echo.
echo [3/5] Checking npm ...
for /f "tokens=*" %%i in ('npm --version 2^>nul') do set NPM_VER=%%i
echo   npm !NPM_VER!

:: 4. Set registry
echo.
echo [4/5] Configuring registry ...
for /f "tokens=*" %%i in ('npm config get registry 2^>nul') do set CUR_REG=%%i
if "!CUR_REG!"=="https://registry.npmmirror.com/" (
    echo   China registry OK
) else (
    echo   Switching to npmmirror ...
    npm config set registry https://registry.npmmirror.com/
)

:: 5. Check dependencies
echo.
echo [5/5] Checking dependencies ...
set "DEPS_OK=1"
if not exist "node_modules\react" set "DEPS_OK=0"
if not exist "node_modules\antd" set "DEPS_OK=0"
if not exist "node_modules\vite" set "DEPS_OK=0"
if !DEPS_OK! == 0 (
    echo   Installing dependencies ...
    if "!PNPM_CMD!"=="pnpm" (
        pnpm install --registry=https://registry.npmmirror.com --prefer-offline >nul 2>&1
    ) else (
        npm install --prefer-cached >nul 2>&1
    )
    echo   Dependencies ready
) else (
    echo   Dependencies ready
)

:: 6. Build (Memory Optimized)
echo.
echo Building ...

:: Memory optimization
set NODE_ENV=production
set DISABLE_ESLINT_PLUGIN=true
set NODE_OPTIONS=%NODE_OPTIONS% --max-old-space-size=2048 --max-semi-space-size=64
set VITE_WORKER_THREADS=2

echo   node: !NODE_VER!
echo   npm:  !NPM_VER!
echo   pnpm: !PNPM_VER!
echo.

:: Clean previous build
if exist "build" (
    echo   Cleaning previous build ...
    rmdir /s /q build
)

:: Build
set "BUILD_RC=1"
if "!PNPM_CMD!"=="pnpm" (
    echo   Building with pnpm ...
    pnpm run build > build.log 2>&1
    set "BUILD_RC=%errorlevel%"
    if !BUILD_RC! neq 0 (
        echo   [WARN] pnpm build failed, trying npm ...
    )
)

if !BUILD_RC! neq 0 (
    echo   Building with npm ...
    npm run build > build.log 2>&1
    set "BUILD_RC=%errorlevel%"
)

if !BUILD_RC! neq 0 (
    echo   [ERROR] Build failed
    if exist "build.log" (
        echo   Last 30 lines:
        powershell -Command "Get-Content build.log -Tail 30"
    )
    pause
    exit /b 1
)

if exist "build.log" del build.log

:: 7. Verify build output
echo.
echo Verifying build output ...
if not exist "build\index.html" (
    echo   [ERROR] build\index.html not found
    pause
    exit /b 1
)
if not exist "build\assets" (
    echo   [ERROR] build\assets not found
    pause
    exit /b 1
)

for /f "tokens=*" %%f in ('dir /b build\assets\*.js 2^>nul') do set JS_FILE=%%f
if not defined JS_FILE set JS_FILE=unknown

set FILE_COUNT=0
for /f "tokens=*" %%f in ('dir /s /b build\*.* 2^>nul') do set /a FILE_COUNT+=1

for /f "tokens=*" %%i in ('dir /s /b build 2^>nul ^| find /c /v ""') do set DIR_COUNT=%%i
echo   build\index.html       OK (!FILE_COUNT! files)
echo   build\assets\!JS_FILE! OK

echo.
echo ========================================
echo   Build complete
echo   Output: %CD%\build\
echo   Files: !FILE_COUNT!
echo ========================================
