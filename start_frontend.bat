@echo off
title CRISISCOMPILER - Frontend Web UI
echo ========================================================
echo Starting CRISISCOMPILER React Frontend on http://localhost:3000
echo ========================================================
cd /d "%~dp0frontend"
npm run dev
pause
