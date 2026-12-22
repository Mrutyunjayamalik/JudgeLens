@echo off
cd /d "%~dp0"
node build.js
if errorlevel 1 exit /b 1
node arena/server.js --open
pause
