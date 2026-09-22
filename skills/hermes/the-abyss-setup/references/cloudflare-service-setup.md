# Cloudflare 命名隧道开机自启配置

## 服务路径坑（2026-08-25 实测）

`cloudflared service install` 注册的是 **Windows 服务 `Cloudflared`**，**不等于** 隧道已启动。常见两个坑：

### 坑 1：安装后不启动

- 用户执行 `cloudflared service start` → 报 `No help topic for 'start'`
- **原因**：`cloudflared service` 子命令只有 `install` 和 `uninstall`，**没有** `start/stop`
- **正确做法**：用 Windows 服务管理器
  ```powershell
  net start Cloudflared
  ```
  看到 `Cloudflared 服务已经启动成功` 才算起来。

### 坑 2：服务找不到配置文件 → 530

- `net start Cloudflared` 报 `请求的服务已经启动`（因为之前手动 `tunnel run` 的进程还在），但 `api.你的域名` 返回 530
- **原因**：服务从 `%LOCALAPPDATA%\cloudflared\`（默认 `C:\Users\<user>\AppData\Local\cloudflared\`）读配置文件
- **我们的配置在**：`C:\Users\<user>\.cloudflared\`
- **两个路径不同**，服务装好之后找不到 `config.yml` 和 `cert.pem`，启动后 530

**修复**：
```powershell
Copy-Item "C:\Users\<user>\.cloudflared\config.yml" "$env:LOCALAPPDATA\cloudflared\config.yml" -Force
Copy-Item "C:\Users\<user>\.cloudflared\cert.pem" "$env:LOCALAPPDATA\cloudflared\cert.pem" -Force
net stop Cloudflared
net start Cloudflared
```

拷贝后服务能读到配置，隧道正常转发，`/health` 返回 `{"status":"ok"}`。

### 完整开机自启流程（PowerShell 管理员）

```powershell
& "C:\Program Files (x86)\cloudflared\cloudflared.exe" service install
Copy-Item "C:\Users\<user>\.cloudflared\config.yml" "$env:LOCALAPPDATA\cloudflared\config.yml" -Force
Copy-Item "C:\Users\<user>\.cloudflared\cert.pem" "$env:LOCALAPPDATA\cloudflared\cert.pem" -Force
net start Cloudflared
```

跑完后关掉手动 `tunnel run` 的 PowerShell 窗口也没事——服务接管了，开机自启。

### 诊断序列

| 症状 | 原因 | 动作 |
|---|---|---|
| `net start Cloudflared` 报"请求的服务已经启动" | 服务已在跑 | 先 `net stop Cloudflared` 再 start |
| `/health` 返回 530 | 服务没读到 config.yml | 把 `~/.cloudflared/config.yml` 拷到 `%LOCALAPPDATA%\cloudflared\` |
| `curl` 通但 SullyOS `Failed to fetch` | 浏览器端问题，不是隧道 | 检查 CORS、混合内容、代理 |