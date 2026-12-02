@echo off
title BioSphere AI Server
cd /d "%~dp0"
echo ========================================================
echo        Starting BioSphere AI (Frontend + Backend)
echo ========================================================
echo.
echo Application will be available at:
echo   - http://localhost:5173/ (Direct Frontend)
echo   - http://localhost/      (Standard HTTP)
echo   - http://localhost:3000/ (Dev Port)
echo.
npm run dev:all
pause

