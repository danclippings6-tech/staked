@echo off
cd /d "%~dp0"
title Staked Dev Server
call npm run stop:dev
echo.
echo  ============================================
echo   STAKED - KEEP THIS WINDOW OPEN
echo  ============================================
echo.
echo  Wait for "Tunnel ready" then scan the QR code.
echo  First phone load takes 2-3 minutes.
echo.
"%~dp0node_modules\.bin\expo.cmd" start --port 8086 --clear --tunnel
if errorlevel 1 (
  echo.
  echo  Expo failed to start. Trying node directly...
  node "%~dp0node_modules\expo\bin\cli" start --port 8086 --clear --tunnel
)
echo.
echo  Server stopped.
pause