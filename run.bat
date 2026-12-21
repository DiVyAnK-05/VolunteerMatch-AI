@echo off
title VolunteerMatch AI - Full Stack Server
echo ==================================================
echo   VolunteerMatch AI (Backend + Frontend)
echo ==================================================
echo.
echo Starting Backend API on http://localhost:4000 ...
start "VolunteerMatch Backend" cmd /k "node server/index.mjs"
echo Starting Frontend on http://localhost:5173 ...
echo.
call npm.cmd run dev
pause
