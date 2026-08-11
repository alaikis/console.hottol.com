@echo off
setlocal enabledelayedexpansion

:: HOTTOL Build Script (Windows / cmd)
:: Usage: cmd\build.cmd

echo ========================================
echo   HOTTOL Build (bun)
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
        pause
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
        pause
        exit /b 1
    )
) else (
    echo   Dependencies ready
)

:: 4. Build
echo.
echo [4/4] Building ...
bun run build
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Build failed
    pause
    exit /b 1
)
echo.
echo ========================================
echo   Build complete -> build\
echo ========================================
pause
