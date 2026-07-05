@echo off
:: Right-click this file -> Run as administrator
netsh advfirewall firewall delete rule name="Staked Expo 8086" >nul 2>&1
netsh advfirewall firewall add rule name="Staked Expo 8086" dir=in action=allow protocol=TCP localport=8086 profile=private
if %errorlevel%==0 (
  echo Firewall opened for Staked on port 8086.
) else (
  echo Failed. Right-click this file and choose "Run as administrator".
)
pause