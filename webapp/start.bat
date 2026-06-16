@echo off
chcp 65001 >nul
title TaloCard Dev Server

echo ============================================
echo        TaloCard Development Environment
echo ============================================
echo.

:: ========== Step 1: Install npm dependencies ==========
echo [Step 1/3] Installing npm dependencies...
echo.
call npm i
if %errorlevel% neq 0 (
    echo [ERROR] npm install failed!
    pause
    exit /b 1
)
echo.
echo [Step 1/3] npm dependencies installed successfully.
echo.
echo ============================================
echo.

:: ========== Step 2: Start Java backend ==========
echo [Step 2/3] Starting Java backend on port 8085...
echo.
start "TaloCard Backend" cmd /c "java -jar Tarot_Backend-1.0.0.jar --server.port=8085 > backend.log 2>&1"
timeout /t 3 /nobreak >nul
echo [Step 2/3] Backend started. View logs: backend.log
echo.
echo ============================================
echo.

:: ========== Step 3: Start Vite dev server ==========
echo [Step 3/3] Starting Vite dev server...
echo.
call npm run dev
