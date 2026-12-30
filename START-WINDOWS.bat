@echo off
cd /d "%~dp0"
echo Installing project dependencies (first run only)...
call npm install
call npm install --prefix server
call npm install --prefix client
echo.
echo Starting DROP GUARD AI...
call npm run dev
pause
