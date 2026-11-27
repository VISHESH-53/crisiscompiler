@echo off
title CRISISCOMPILER - Complete System Launcher
echo ========================================================
echo  CRISISCOMPILER — DEBUG THE PLAN BEFORE THE CRISIS HITS
echo  TECHFUSION - IDEATHON 2026 Prototype
echo ========================================================
echo.
echo [1/2] Starting Backend API Server (Port 8000)...
start "CRISISCOMPILER Backend" cmd /c "start_backend.bat"

echo [2/2] Starting Frontend UI Server (Port 3000)...
start "CRISISCOMPILER Frontend" cmd /c "start_frontend.bat"

echo.
echo System components initialized!
echo Backend:  http://localhost:8000/docs
echo Frontend: http://localhost:3000
echo.
timeout /t 3 >nul
start http://localhost:3000
