@echo off
chcp 65001 >nul
set "LOG=D:\hermers\hermes_portable\.hermes\tunnel_check.log"
set "DATE=2026-08-26"

:: 检测 tunnel 是否通
for /f "delims=" %%a in ('curl -s -o nul -w "%%{http_code}" --max-time 8 https://api.hapc.store/health') do set "CODE=%%a"

if "%CODE%"=="200" (
    echo [%DATE% %time:~0,8%] OK → tunnel 正常
) else (
    echo [%DATE% %time:~0,8%] FAIL (code=%CODE%) → 重启中...
    taskkill /F /IM cloudflared.exe >nul 2>&1
    sc stop Cloudflared >nul 2>&1
    timeout /t 2 /nobreak >nul
    sc start Cloudflared
    timeout /t 3 /nobreak >nul
    for /f "delims=" %%b in ('curl -s -o nul -w "%%{http_code}" --max-time 8 https://api.hapc.store/health') do set "CODE2=%%b"
    if "%CODE2%"=="200" (
        echo [%DATE% %time:~0,8%] RECOVERED → 已恢复
    ) else (
        echo [%DATE% %time:~0,8%] STILL DOWN (code=%CODE2%) → 修复失败
    )
)

echo. >> "%LOG%"
echo 日志在: %LOG%
pause