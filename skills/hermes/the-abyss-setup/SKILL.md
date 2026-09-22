---
name: the-abyss-setup
description: 部署 Hermes 独立 iOS 客户端（The Abyss / SullyOS），绕过微信限流。触发：迁移到任何 iOS API 客户端时。
---

# 独立 iOS 客户端部署

把 Hermes 后端暴露给局域网内的 iOS 客户端（The Abyss、SullyOS 或类似），绕开微信/iLink 的限流和气泡合并。

底层全是同一套机制：**Hermes API Server（port 8642, OpenAI 兼容接口）+ 局域网 + 防火墙放行**。前端不同只是填 API 地址的方式不同。

## 前置条件

- iOS 客户端已装好（App Store / Web 均可）
- Hermes Gateway 运行中
- 手机和后端在同一局域网（同网段，例如都是 192.168.10.x）
- 如果是**浏览器类客户端**（SullyOS Web、Safari 直连），还需要 CORS 放行（见下文）

## 步骤

### 1. 后端：`.env` 加一行

```
API_SERVER_HOST=0.0.0.0
```

默认 `127.0.0.1` 只收本机，手机够不着。改完重启 gateway。

### 2. 后端：确认 API Server 起来

看到 `API server listening on http://0.0.0.0:8642` 即成功。

API Key 用 `hermes config set api_server.key <key>` 生成，或从 `.env` 的 `API_SERVER_KEY` 取。

### 3. 拿到后端当前内网 IP（每次都要重查）

`hermes gateway status` 确认进程活着 → `ipconfig`（Windows）或 `ifconfig`（Mac/Linux）找 IPv4。

**不要沿用上次会话记的 IP**——IP 会随路由器/网络变更漂移。

### 4. 手机填 URL 和 key

装好客户端，在设置里填：
- URL：`http://<内网IP>:8642` 或 `http://<内网IP>:8642/v1`（看客户端要求，/v1 是给 OpenAI 兼容 API 用的）
- API Key：上一步的密钥
- Model：SullyOS 类客户端有时强制要求填模型名才能保存，随便写一个如 `hermes-agent`

## 迁移后收尾

- 停掉微信端 cron 任务（90 分钟问候、30 分钟随机唤醒）
- iLink 那套不再维护
- 每日 5 点日报、每周一 21 点周报照常

## 5. 浏览器类客户端必做：CORS 放行

SullyOS、Safari 直连、任何 Web 客户端都会遇到 **`Failed to fetch`**——这不是地址错了，是 Hermes API server 从 0.7.0 开始默认开启 CORS origin protection，禁止跨域浏览器请求。

**关键**：`API_SERVER_CORS_ORIGINS` 必须写在 `.env` 里（和环境变量绑定），不要写 `config.yaml`。`hermes config set API_SERVER_CORS_ORIGINS '*'` 会落到 `config.yaml`，报 yellow warning "not a recognized config key"——看起来成功，实际 API server **不会读**，CORS 仍然不生效。

正确写法：
```
API_SERVER_CORS_ORIGINS=*
```
追加到 `D:\hermers\hermes_portable\.env`，然后 `hermes gateway restart`。

宽松先用 `*`，通了以后再收紧到具体 origin。

## 6. Windows 防火墙放行 8642（必做）

`0.0.0.0:8642 LISTENING` 不代表外网能进——Windows 防火墙默认拦入站。必须加规则。

**右键 PowerShell → 以管理员身份运行**（标题栏有 Administrator），敲：

公用网络：
```
netsh advfirewall firewall add rule name="Hermes API 8642" dir=in action=allow protocol=TCP localport=8642 profile=public
```

专用网络：
```
netsh advfirewall firewall add rule name="Hermes API 8642" dir=in action=allow protocol=TCP localport=8642 profile=domain,private
```

判断网络类型：Windows 点右下角 WiFi 图标，看当前网络下面写的是"公用网络"还是"专用网络"。**profile 必须匹配，否则规则形同虚设。**

如果 netsh 报"请求的操作需要提升"，说明你开的不是管理员窗口，重开。

## 7. 浏览器混合内容拦截（HTTPS 页面 → HTTP API）

**重要**：SullyOS 通常托管在 GitHub Pages 等 HTTPS 站点上。当浏览器类客户端（SullyOS Web、Safari）从 `https://` 页面请求 `http://` 的 API 时，iOS Safari 的**混合内容策略**会直接拦截请求，表现为 `Failed to fetch`，请求根本发不出去。

**这和 CORS 是两回事**——CORS 头在请求到达服务器后才检查，混合内容在请求发出前就被浏览器拦截了。

**症状对照**：
- 本机 `curl http://<内网IP>:8642/health` 通
- 手机 Safari 直接打开 `http://<内网IP>:8642/health` 通（地址栏访问不触发混合内容检查）
- 但 SullyOS 页面（HTTPS 来源）始终 `Failed to fetch`
- 服务器返回的 `Access-Control-Allow-Origin: *` 完全正确，但请求根本到不了服务器

**三种解法**：

### 7a. Cloudflare Tunnel（临时可用，实测偏脆）

Cloudflare 临时隧道（trycloudflare.com）给本地 HTTP 服务套 HTTPS 壳，静默处理混合内容拦截。

**实测缺陷（2026-08-23 多次跑）**：
- 临时隧道进程会莫名死掉（`tasklist | grep cloudflared` 找不到），死一次 URL 就失效
- 每次重启生成**新地址**，SullyOS 得跟着改
- PC 本机 DNS 解析不了 `*.trycloudflare.com`（`curl`/`nslookup` 超时）属正常现象，别当成故障去排查——但手机端同样会出现 no-cors 直连失败，此时多半是梯子/代理分流把该域名掐了
- 请求体大的时候（SullyOS 会把整段对话历史发过去，实测 200KB/254 条消息）更容易断
- 定位：只适合临时验证连通性，不能当长期方案

```bash
# 安装（Windows）
# 下载 cloudflared-windows-amd64.exe，放到 C:\Program Files (x86)\cloudflared\
# 或直接运行
"D:\path\to\cloudflared.exe" tunnel --url http://localhost:8642
```

隧道启动后输出：
```
Your quick Tunnel has been created! Visit it at (it may take some time to be reachable):
https://<random-words>.trycloudflare.com
```

SullyOS 里 URL 填：
```
https://<random-words>.trycloudflare.com/v1
```

**注意**：临时隧道每次重启生成新地址，SullyOS 里需要重新改 URL。如需固定地址，注册 Cloudflare 账号配命名隧道。

**验证**：
```bash
curl -s --max-time 10 https://<random-words>.trycloudflare.com/health
# 返回 {"status":"ok"}
```

### 7b. 蒲公英虚拟网络（替代物理局域网）

两部设备都装蒲公英，同一账号登录，自动分配虚拟 IP（`172.16.x.x`）。蒲公英创建的是 P2P 虚拟隧道，不受物理 WiFi 网段、路由器 DHCP 影响。

**步骤**：
1. 两部设备装蒲公英 App，登录同一账号
2. 确认设备列表里两台都在线，看到虚拟 IP（如电脑 `172.16.1.246`，手机 `172.16.2.116`）
3. 防火墙第 6 步已经放行了 8642，不需要额外配置
4. SullyOS URL 填：`http://<电脑虚拟IP>:8642/v1`

**注意**：蒲公英虚拟 IP 在设备重连后可能变化，每次重新查看。

### 7d. natapp（国内穿透，国内网络更稳）

用户实测 CF 临时隧道在国内网（网线 + 移动网络）偏脆后转向的方案。natapp 是国内 ngrok 服务，走阿里云 BGP 机房，国内链路比 Cloudflare 快且稳。

**流程**：
1. 注册 natapp.cn → 买隧道拿 authtoken（免费隧道可用但"不定时强制更换域名"，和 CF 临时隧道一个毛病；VIP_1 ¥9/月可固定域名 + HTTPS + 绑定自主域名）
2. 客户端下载需要 authtoken，否则下不了：
```
powershell -c "irm https://natapp.cn/get.ps1?authtoken=<token> | iex"
```
3. 隧道类型选 Web（HTTP/HTTPS），本地端口填 8642
4. SullyOS URL 填 natapp 给出的公网地址 + `/v1`

注意：natapp 客户端下载被登录态挡着，必须先注册买隧道才能拿到 exe。

### 7c. 本地 HTTP 托管（彻底规避混合内容）

把 SullyOS 的静态文件从 GitHub Pages 下载到本地，用 Python http.server 等工具从本地 HTTP 提供服务。页面和 API 都是 HTTP → 混合内容不拦截。

### 7e. Cloudflare 命名隧道 + 自有域名（推荐长期方案）

临时隧道（7a）太脆：进程随机死、每次换地址、国内 DNS 解析不稳。**如果你有自己的域名**，配命名隧道一劳永逸。

**前置**：一个域名（任何注册商都行，腾讯云/Porkbun/Namecheap 等），一个 Cloudflare 账号（免费）。

**步骤**：

1. **域名 DNS 托管到 Cloudflare**：dashboard.cloudflare.com → Add a site → 输入域名 → 选 Free 计划 → 按提示把注册商的 NS 改成 Cloudflare 给的两个 NS。等待 NS 生效（数分钟到数小时）。

2. **cloudflared 登录**（PowerShell）：
   ```powershell
   & "C:\Program Files (x86)\cloudflared\cloudflared.exe" tunnel login
   ```
   浏览器弹出授权页，选你的域名授权。完成后 `C:\Users\<user>\.cloudflared\cert.pem` 生成。

   **注意**：如果 PowerShell 卡住不弹浏览器，加 `--browser` 参数指定浏览器路径：
   ```powershell
   & "C:\Program Files (x86)\cloudflared\cloudflared.exe" tunnel login --browser "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
   ```

3. **创建命名隧道**：
   ```powershell
   & "C:\Program Files (x86)\cloudflared\cloudflared.exe" tunnel create hermes-api
   ```
   生成 `<UUID>.json` 凭据文件和隧道 ID。**记下 UUID**。

4. **绑定子域名**：
   ```powershell
   & "C:\Program Files (x86)\cloudflared\cloudflared.exe" tunnel route dns hermes-api api.你的域名
   ```
   Cloudflare 自动给 `api.你的域名` 加一条 CNAME 指向隧道。

5. **创建配置文件** `C:\Users\<user>\.cloudflared\config.yml`：
   ```yaml
   tunnel: <第3步的UUID>
   credentials-file: C:\Users\<user>\.cloudflared\<UUID>.json
   ingress:
     - hostname: api.你的域名
       service: http://localhost:8642
     - service: http_status:404
   ```

   **注意**：`tunnel run --url` 在较新版本的 cloudflared 中已不支持，必须用 config.yml 方式。

6. **启动隧道**：
   ```powershell
   & "C:\Program Files (x86)\cloudflared\cloudflared.exe" tunnel --config $HOME\.cloudflared\config.yml run
   ```

7. **验证**：
   ```bash
   curl -s https://api.你的域名/health
   # 返回 {"status": "ok"}
   ```

8. **CORS 验证**（浏览器类客户端必做）：
   ```bash
   curl -v -X OPTIONS https://api.你的域名/v1/chat/completions \
     -H "Origin: https://你的前端域名" \
     -H "Access-Control-Request-Method: POST" \
     -H "Access-Control-Request-Headers: authorization,content-type"
   # 应返回 200 + access-control-allow-origin: *
   ```

   Hermes API server 自带 CORS 处理（`Access-Control-Allow-Origin: *`），**不需要额外配 Worker 或改 config.yaml**——只要 `.env` 里 `API_SERVER_CORS_ORIGINS=*` 已设置即可（见第 5 步）。

**SullyOS 配置**：
- URL：`https://api.你的域名/v1`
- KEY：`.env` 里的 `API_SERVER_KEY`
- MODEL：`hermes-agent`

**开机自启**（可选）：

```powershell
& "C:\Program Files (x86)\cloudflared\cloudflared.exe" service install
```

**装完别以为能用了**——`cloudflared service install` 只是注册 Windows 服务，**不启动**。而且服务从 `%LOCALAPPDATA%\cloudflared\` 读配置文件，不是 `~/.cloudflared\`。必须先拷文件再启动：

```powershell
Copy-Item "C:\Users\<user>\.cloudflared\config.yml" "$env:LOCALAPPDATA\cloudflared\config.yml" -Force
Copy-Item "C:\Users\<user>\.cloudflared\cert.pem" "$env:LOCALAPPDATA\cloudflared\cert.pem" -Force
net start Cloudflared
```

看到 `Cloudflared 服务已经启动成功` 才算起。

**启动/停止走 Windows net 命令**，不是 `cloudflared service` 的子命令（`cloudflared service` 只有 `install/uninstall`）：

```powershell
net start Cloudflared
net stop Cloudflared
```

详见 `references/cloudflare-service-setup.md`。

**隧道断连诊断表**：gateway 200、tunnel 530、cloudflared 进程活着 = tunnel 内部僵住，需要重启服务。完整三步诊断 + 结果判读矩阵 + UAC 弹窗坑见 `references/tunnel-530-diagnosis.md`。

## 8. 诊断序列（从本机跑，逐条排除）

```bash
hermes gateway status                                 # 确认进程活着，记 PID
netstat -an | grep 8642                               # 确认 0.0.0.0:8642 LISTENING
curl -s --max-time 5 http://127.0.0.1:8642/health     # 本机通，返回 {"status":"ok"}
curl -s --max-time 5 http://<内网IP>:8642/health       # 外网通，说明防火墙放行成功
```

**症状对照：**
- curl 127.0.0.1 也超时 → Gateway 没起来，`hermes gateway run --replace`
- curl 127.0.0.1 通，内网 IP 超时 → 防火墙没放行，回到第 6 步
- 本机 curl 全部通，手机 `Failed to fetch` → **CORS 问题**（浏览器类客户端），回到第 5 步
- 本机 curl 内网 IP 超时，`netstat` 看到本机 IP 和手机 IP 是不同网段 → **两台机器不在同一 WiFi**，或 IP 变了

## 已知陷阱

- `API_SERVER_HOST` 必须写 `0.0.0.0`，不是 `localhost` 也不是内网 IP
- 这个变量写在 `.env`，不写在 `config.yaml`；`hermes config set` 改的是 `config.yaml`
- 重启 gateway 前把 `.env` 里的 `API_SERVER_KEY` 和 `API_SERVER_HOST` 都确认到位
- `netsh` 加防火墙规则必须管理员权限，普通 PowerShell 一律报"需要提升"
- 浏览器客户端必须配 CORS，否则一律 `Failed to fetch`——别把 CORS 错误当成地址错或网络不通去排查
- 不要给不存在的命令乱起名字——推荐前先用 `hermes <命令> --help` 确认存在
- hermes.exe 便携版路径是 `D:\hermers\hermes_portable\hermes-agent\venv\Scripts\hermes.exe`；PowerShell 用 `&` 调用运算符：`& "D:\hermers\hermes_portable\hermes-agent\venv\Scripts\hermes.exe" gateway run --replace`
- **API key 两端必须一致**：客户端（SullyOS）里存的 key 必须等于 `.env` 的 `API_SERVER_KEY`。换 key 后客户端没跟着改，请求会 401，SullyOS 报 `Invalid gateway API key`。`.env` 是 secret-bearing 文件，工具读不了，改 key 时务必手动同步客户端
- hermes 便携版没有 `hermes gateway doctor` 之类的子命令，别编——用 `hermes gateway --help` 查真实子命令
- 用户已弃 The Abyss，改选 SullyOS；但底层流程不变，这个 skill 通用

## 诊断陷阱（实战总结）

- **429 额度用完伪装成网络故障**：模型供应商（SenseNova 等）额度耗尽时，Hermes API Server 收到请求后转发给供应商，供应商返回 429，但浏览器端表现为 126s 超时 + `Failed to fetch`，看起来和 CORS/网络问题一模一样。**区分方法**：`curl` 直测 `http://127.0.0.1:8642/v1/chat/completions`——如果 `/health` 和 `/v1/models` 都通但 chat 接口超时/000，先查模型供应商额度，别查网络。

- **CLI 会话 vs API Server 走的是不同 provider**：CLI 直连的 agent（用户打字跟余白对话那个窗口）用的是 `model.default` + `model.provider`；SullyOS 走 API Server，也是读 `model.default` + `model.provider`。但 CLI 会话**绕过 API Server 直连 provider**，而 SullyOS **必须经 API Server 转发**。所以两边可以共用同一个 provider key，但故障排查时**不能互相印证**——CLI 那边 429 不代表 API Server 那边也 429（可能 Gateway 自己没把错误传回来）。
- **统一用一个 provider key 时**：修改 config.yaml 的 `custom_providers` 中对应 name 的 `api_key` 行，两边自然共用，不用重复配置。改完必须重启 Gateway（见下一条）。
- **API key 两端不同步**：Gateway 重启或 `.env` 更新后 `API_SERVER_KEY` 可能变（尤其 `.env` 被 `write_file` 覆盖时）。SullyOS 端存的旧 key 会 401 `Invalid gateway API key`，但浏览器表现仍是 `Failed to fetch`（126s 超时）。**确认方法**：`curl -H "Authorization: Bearer <key>" http://127.0.0.1:8642/v1/models`——401 就是 key 不对，200 就是 key 对。

- **config.yaml 里的 Unicode 特殊连字符**：用户手动编辑 config.yaml 时，某些字符（如 provider name 里的 `‑` U+2011 非 ASCII 连字符）和普通 `-`（U+002D）视觉上无法区分，但 Hermes 匹配时会报 `Unknown provider`。用 `sed -n '<line>p' <file> | xxd` 查 hex 确认。修复用 `sed -i` 全局替换。

- **模型供应商配置变更后必须重启 Gateway**：`hermes config set model.default` 和 `model.provider` 改完后，Gateway 不会热重载——必须 `hermes gateway restart`（或 stop + run --replace）。否则 API Server 仍用旧模型/旧供应商。

- **cloudflared `tunnel run --url` 已不支持**：较新版本 cloudflared 移除了 `--url` 参数，`tunnel run <name> --url http://localhost:8642` 会报参数错误。改用 `config.yml` 方式（见 7e 步骤 5）。

- **cloudflared 登录卡住**：`tunnel login` 不弹浏览器时，PowerShell 会一直卡。加 `--browser` 参数指定浏览器路径。登录成功后 `cert.pem` 出现在 `~/.cloudflared/`。

- **临时隧道 vs 命名隧道的诊断区别**：临时隧道（trycloudflare.com）的 URL 每次重启都变，死掉后域名直接不可达（530/超时）。命名隧道（api.你的域名）地址固定，只要 cloudflared 进程在跑就活着。如果用户报告"昨天能用今天不行"，先问清楚用的是哪种隧道。

- **`tunnel run <name>` 不带 `--config` 的陷阱**：只注册 tunnel，**不读 ingress 规则**，`api.hapc.store` 请求全部落到默认 8080（空），表现为 `curl` 零字节返回、浏览器 126s 超时、`/health` 和 `/v1/health` 都返回 200（边缘 404 默认页）。**区分方法**：不带 `--config` 时 cloudflared 输出里**没有** `Starting listener for tunnel` 这行；带 `--config` 才有。**正确用法**：`cloudflared tunnel --config <config.yml> run <name>`。

- **PowerShell `curl` 是 `Invoke-WebRequest` 的别名**：`curl -H "Key: Value" -d '...'` 会报 `Cannot bind argument to parameter 'Headers'`。**必须用 `curl.exe`**（带 .exe 后缀）才能调用真正的 curl，语法才和 Linux 一致。

- **cloudflared 进程死掉 vs tunnel 注册没读 config**：进程死掉时 `curl https://api.你的域名` 返回 530/502/连接拒绝；进程活着但没带 `--config` 时 `curl` 零字节挂到超时。**区分方法**：`tasklist | findstr cloudflared` 确认进程在；进程在但请求超时就是没带 `--config`。

- **cloudflared 进程活着但 tunnel 僵住**：`tasklist` 显示进程在、config.yml 指向正确、gateway `localhost:8642` curl 返回 200，但 `curl https://api.你的域名` 返回 530（`error code: 1033`）。**这是 tunnel 链路内部卡死，不是进程死也不是 config 错**——cloudflared 进程在但和 gateway 的内连断了。修复：`net stop Cloudflared && net start Cloudflared`（需管理员权限，terminal 里 `Start-Process -Verb RunAs` 的 UAC 弹窗用户看不到，直接让用户开管理员 PowerShell 手动执行）。

  **重启后仍 530**：多半是多进程冲突——之前手动 `tunnel run` 开过的实例没关干净，跟服务进程抢同一个 tunnel UUID 导致僵尸 QUIC 连接。**先用 `taskkill /F /IM cloudflared.exe` 清光所有 cloudflared 进程，再 `sc stop Cloudflared && sc start Cloudflared`**（`sc restart` 会被僵死的 STOP_PENDING 卡住）。完整排查路径见 `references/tunnel-530-diagnosis.md`。

- **tunnel 窗口关掉 = 隧道死**：手动 `tunnel run` 开在 PowerShell 窗口，窗口一关隧道就掉。想持久化，装成 Windows 服务（`cloudflared service install` + 拷文件到 `%LOCALAPPDATA%\cloudflared\` + `net start Cloudflared`），或钉任务栏保持窗口开。