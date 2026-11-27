@echo off
title CRISISCOMPILER - Backend API Server
echo ========================================================
echo Starting CRISISCOMPILER FastAPI Engine on http://localhost:8000
echo ========================================================
cd /d "%~dp0backend"
venv\Scripts\uvicorn.exe app.main:app --host 0.0.0.0 --port 8000 --reload
pause
