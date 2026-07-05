@echo off
title Staked Dev Server - TUNNEL (port 8086)
cd /d "C:\Users\Eagle\proof-v2"
echo.
echo  STAKED - DO NOT CLOSE THIS WINDOW
echo  =================================
echo  Using TUNNEL mode (works even if Wi-Fi/firewall blocked LAN).
echo  Wait for QR code - first load can take 2-3 minutes.
echo  Delete old Staked entries in Expo Go before scanning.
echo.
"C:\Program Files\nodejs\node.exe" node_modules\expo\bin\cli start --port 8086 --clear --tunnel
echo.
echo Server stopped.
pause
