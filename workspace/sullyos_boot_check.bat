@echo off
chcp 65001 >nul
title 余白 SullyOS 链路启动自检
setlocal enabledelayedexpansion

set "LOG=D:\hermers\hermes_portable\.hermes\boot_check.log"
set "HERMES=D:\hermers\hermes_portable\hermes-agent\venv\Scripts\hermes"
set "APIKEY=c3933c2165f38586ad8ae611db89b6554f872fd53d5c05cda34453223e462a3e"

echo.
echo ============================================================
echo   余白链路启动自检  %date% %time:~0,8%
echo ============================================================
echo.

:: ── 第 1 步：检查 Hermes gateway ────────────────────────────
echo [1/4] 检查 Hermes gateway (端口 8642) ...
set "GATEWAY_OK=0"
for /f "delims=" %%a in ('curl -s -o nul -w "%%{http_code}" --max-time 5 http://127.0.0.1:8642/health') do set "GW_CODE=%%a"
if "!GW_CODE!"=="200" (
    echo        已运行，跳过启动
    set "GATEWAY_OK=1"
) else (
    echo        未运行，正在启动 ...
    start "" /min cmd /c ""%HERMES%" gateway start"
    echo        等待 gateway 就绪 ...
    timeout /t 12 /nobreak >nul
    for /f "delims=" %%b in ('curl -s -o nul -w "%%{http_code}" --max-time 5 http://127.0.0.1:8642/health') do set "GW_CODE2=%%b"
    if "!GW_CODE2!"=="200" (
        echo        启动成功
        set "GATEWAY_OK=1"
    ) else (
        echo        [FAIL] gateway 启动失败，请手动运行 hermes gateway start 看报错
    )
)

:: ── 第 2 步：检查 Cloudflared 隧道服务 ───────────────────────
echo.
echo [2/4] 检查 Cloudflared 隧道 ...
set "SVC_STATE="
for /f "tokens=3" %%s in ('sc query Cloudflared ^| findstr "STATE"') do set "SVC_STATE=%%s"
if /i "!SVC_STATE!"=="RUNNING" (
    echo        服务运行中
) else (
    echo        服务未运行，启动中 ...
    sc start Cloudflared >nul 2>&1
    timeout /t 4 /nobreak >nul
)

:: ── 第 3 步：检查公网隧道连通性 ─────────────────────────────
echo.
echo [3/4] 检查公网链路 api.hapc.store ...
set "TUNNEL_OK=0"
for /f "delims=" %%c in ('curl -s -o nul -w "%%{http_code}" --max-time 10 https://api.hapc.store/health') do set "TUN_CODE=%%c"
if "!TUN_CODE!"=="200" (
    echo        公网链路正常
    set "TUNNEL_OK=1"
) else (
    echo        [WARN] 公网链路异常 (code=!TUN_CODE!)，等待重试 ...
    timeout /t 8 /nobreak >nul
    for /f "delims=" %%d in ('curl -s -o nul -w "%%{http_code}" --max-time 10 https://api.hapc.store/health') do set "TUN_CODE2=%%d"
    if "!TUN_CODE2!"=="200" (
        echo        重试后恢复
        set "TUNNEL_OK=1"
    ) else (
        echo        [FAIL] 隧道未通，疑似 Cloudflared 假死，自动重启服务 ...
        echo        ※ 将弹出 UAC 管理员确认框，请点"是"
        powershell -Command "Start-Process cmd -ArgumentList '/c net stop Cloudflared & net start Cloudflared' -Verb RunAs -Wait"
        timeout /t 10 /nobreak >nul
        for /f "delims=" %%f in ('curl -s -o nul -w "%%{http_code}" --max-time 10 https://api.hapc.store/health') do set "TUN_CODE3=%%f"
        if "!TUN_CODE3!"=="200" (
            echo        Cloudflared 已重启，隧道恢复
            set "TUNNEL_OK=1"
        ) else (
            echo        [FAIL] 重启后仍不通。排查：^
            echo           1. 是否开代理/梯子拦截了 api.hapc.store ^
            echo           2. 手动管理员 cmd 运行: net stop Cloudflared ^& net start Cloudflared
        )
    )
)

:: ── 第 4 步：真实发送一条测试消息（验证模型链路）───────────
echo.
echo [4/4] 发送测试消息验证模型链路（约 10-20 秒）...
set "MODEL_OK=0"
for /f "delims=" %%e in ('curl -s --max-time 40 -X POST https://api.hapc.store/v1/chat/completions -H "Authorization: Bearer %APIKEY%" -H "Content-Type: application/json" -d "{\"model\":\"hermes-agent\",\"messages\":[{\"role\":\"user\",\"content\":\"回复三个字：测试通过\"}],\"stream\":false,\"max_tokens\":20}"') do set "MODEL_RESP=%%e"
echo        响应: !MODEL_RESP:~0,200!
echo !MODEL_RESP! | findstr /i "choices content" >nul 2>&1 && set "MODEL_OK=1"
if "!MODEL_OK!"=="1" (
    echo        模型链路正常
) else (
    echo        [WARN] 模型未返回预期内容，请检查上面的响应
)

:: ── 汇总 ────────────────────────────────────────────────────
echo.
echo ============================================================
if "!GATEWAY_OK!"=="1" if "!TUNNEL_OK!"=="1" if "!MODEL_OK!"=="1" (
    echo   ✓ 全链路正常，可以打开 SullyOS 使用了
) else (
    echo   △ 有环节异常，请看上面标记 [FAIL]/[WARN] 的步骤
)
echo ============================================================
echo.
echo 检测日志已写入: %LOG%
echo !date! !time:~0,8!  gateway=!GATEWAY_OK! tunnel=!TUNNEL_OK! model=!MODEL_OK! >> "%LOG%"
echo.
pause
