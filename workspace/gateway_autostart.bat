@echo off
chcp 65001 >nul
:: 余白 Hermes gateway 开机自启脚本
timeout /t 15 /nobreak >nul

set "HERMES=D:\hermers\hermes_portable\hermes-agent\venv\Scripts\hermes"
set "LOG=D:\hermers\hermes_portable\.hermes\gateway_autostart.log"

echo [%date% %time:~0,8%] autostart gateway ... >> "%LOG%"
start "" /min cmd /c ""%HERMES%" gateway start >> "%LOG%" 2>&1"
echo [%date% %time:~0,8%] start cmd issued >> "%LOG%"
