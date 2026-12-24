@echo off
cd /d "%~dp0"
title LOST SIGNAL: 07
where node >nul 2>nul || (echo Node.js was not found. Install it from nodejs.org & pause & exit /b 1)
node tools\serve.mjs %*
if errorlevel 1 pause
