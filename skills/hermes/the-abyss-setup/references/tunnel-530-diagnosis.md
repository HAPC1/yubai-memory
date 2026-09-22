# Cloudflare 命名隧道连不上（HTTP 530 / Load failed）

**触发场景**：SullyOS 通过 `https://api.hapc.store` 发消息，浏览器报 `TypeError: Load failed`，请求在拿到响应头之前断掉。`api.hapc.store` 是 Cloudflare 命名隧道（指向 `localhost:8642`）。

---

## 三步诊断（从这台机器上跑）

```bash
# 1. 本地 gateway 活着吗？
curl -s -o /dev/null -w "gateway HTTP: %{http_code}\n" "http://localhost:8642/health" --max-time 8

# 2. 隧道出口通吗？
curl -s -o /dev/null -w "tunnel HTTP: %{http_code}\n" "https://api.hapc.store/health" --max-time 10

# 3. cloudflared 进程活着吗？
tasklist | findstr cloudflared
```

## 结果判读

| gateway | tunnel | cloudflared 进程 | 结论 |
|---|---|---|---|
| 200 | 530 | 活着 | **tunnel 僵住**（Cloudflare 返回 `error code: 1033 "Origin Server Unreachable"`）→ 重启 Cloudflared 服务。重启后若仍 530，继续往下排查多重进程冲突/僵尸连接（见下文"重启后仍 530"章节） |
| 200 | 200 | 活着 | 隧道正常，问题是 SullyOS 那端（CORS/key/混合内容） |
| 超时/拒绝 | — | — | Gateway 挂了，先起 Gateway |
| — | 530/502 | 死 | cloudflared 进程死了 → 重启服务 |
| 200 | 零字节超时 | 活着 | tunnel 注册时没带 `--config`（ingress 规则没读） |

## 530 + gateway 200 + 进程活着 → 修复

```powershell
net stop Cloudflared
net start Cloudflared
```

**必须管理员权限**。普通 PowerShell 报"请求的操作需要提升"。

**在 Hermes terminal 里重启失败的坑**：

| 尝试 | 结果 |
|---|---|
| `taskkill /F /PID <cloudflared pid>` | 拒绝访问——进程属 System，Session 0 |
| `net stop Cloudflared` | 需要提升 |
| `powershell -Command "Start-Process net.exe -ArgumentList 'stop','Cloudflared' -Verb RunAs -Wait"` | 弹 UAC 窗口，但 terminal 环境里用户看不到/点不了弹窗，超时被拒 |

**正确做法**：让用户自己开管理员 PowerShell（Win 搜 PowerShell → 右键"以管理员身份运行"，标题栏有 Administrator），手动敲 `net stop Cloudflared && net start Cloudflared`。

修复完立刻验证：
```bash
curl -s -o /dev/null -w "tunnel HTTP: %{http_code}\n" "https://api.hapc.store/health" --max-time 10
# 应返回 200
```

## 补充症状

浏览器报的 `TypeError: Load failed`（不是超时、不是 CORS error）是 tunnel 断的典型表现——浏览器根本拿不到 HTTP 响应，Resource Timing 里也没有这条请求的记录。`no-cors` 直连域名成功只能说明域名 DNS 可达，不能说明 tunnel 链路通。

---

## 重启后仍 530：多进程冲突 / 僵尸连接

**症状**：`net start Cloudflared` 成功、服务状态 RUNNING、`tasklist` 显示进程在，但 `curl https://api.hapc.store/health` 仍然 530（`error code: 1033`）。

**根因**：多个 cloudflared 进程同时持有同一个 tunnel UUID，互相挤掉连接。常见触发场景：用户手动 `tunnel run` 开过一个实例没关干净，服务进程起来后被老实例的僵尸 QUIC 连接占住。

**诊断确认**：

```bash
# 手动开一个 debug 实例看能否通
"C:\Program Files (x86)\cloudflared\cloudflared.exe" tunnel --loglevel debug --config "$HOME\.cloudflared\config.yml" run
# 观察输出：所有 pre-checks PASS、QUIC 连接成功、Registered tunnel connection → 说明环境本身没病，是服务进程被别的实例挤了
# 注意 --loglevel 要放在 tunnel 后面、run 前面
```

如果手动实例能通、服务实例不通 → **多进程冲突确认**。

**修复**（管理员权限）：

```powershell
taskkill /F /IM cloudflared.exe      # 强制结束所有 cloudflared 进程（服务进程 + 手动实例全部清光）
sc stop Cloudflared                  # 停服务
sc start Cloudflared                 # 重新起服务
```

三行跑完立刻验：
```bash
curl -s https://api.hapc.store/health
# 应返回 {"status":"ok"}
```

**为什么不用 sc 直接重启**：`sc restart Cloudflared` 等价于 stop + start，但 stop 时如果进程已经僵住（STOP_PENDING 卡死），`sc stop` 会卡住不动。先用 `taskkill /F` 从外部杀掉能绕过僵死的 STOP_PENDING 状态。

## 重启后仍 530：`binPath` 缺 `tunnel run` 参数

**症状**：服务状态 RUNNING，`sc start` 报 "1056 服务的实例已在运行中" 但 tunnel 还是 530，手动 `taskkill + sc stop + sc start` 三招都不管用。

**根因**：Windows 服务注册时 `BINARY_PATH_NAME` 只填了可执行文件路径，**缺了 `tunnel run` 子命令和 config 参数**：

```
# 错误：服务启动时不建立任何隧道连接
BINARY_PATH_NAME = "C:\Program Files (x86)\cloudflared\cloudflared.exe"

# 正确
BINARY_PATH_NAME = "C:\Program Files (x86)\cloudflared\cloudflared.exe" --config C:\Users\<user>\.cloudflared\config.yml tunnel run
```

**诊断确认**（管理员 cmd）：
```
sc qc Cloudflared
# 看 BINARY_PATH_NAME 那行，缺 tunnel run 就是它
```

**修复**（管理员权限）：
```powershell
taskkill /F /IM cloudflared.exe
sc stop Cloudflared
sc config Cloudflared binPath= "\"C:\Program Files (x86)\cloudflared\cloudflared.exe\" --config C:\Users\<user>\.cloudflared\config.yml tunnel run"
sc start Cloudflared
```

`sc config` 不能在服务运行时修改——必须先停服务。改完验证 `curl -s https://api.hapc.store/health` 返回 200。

**这条修改是持久的**，重启电脑生效，不用重复操作。

---

## SullyOS 链路延迟分析（诊断慢速时使用）

SullyOS 一条消息往返走 14 跳（去 7 回 7），每层都有延迟：

```
SullyOS 浏览器 → Cloudflare 边缘 → cloudflared (本地 PC) → localhost:8642
→ Hermes Gateway → 模型供应商 → (原路返回)
```

| 层 | 延迟来源 | 典型量级 |
|---|---|---|
| Cloudflare 边缘 → cloudflared | QUIC 隧道 RTT（中国↔LAX） | 单向 150-300ms |
| Gateway 协议转换 | SullyOS ↔ 供应商格式互转 | 几十到几百 ms |
| 模型供应商 | TTFT + 生成速度 | 毫秒到秒级 |
| Stream 缓冲 | Gateway 把流分块发回 | 几十 ms |

**对比微信端**：微信端直接连本地 gateway（不走 Cloudflare tunnel），少 400-800ms 起步，这是微信端比 SullyOS 快的根本原因，跟模型无关。

**优化优先级**：换更快模型 > Gateway 减少 stream 转换 > 其他。Cloudflare tunnel 的物理延迟跑不掉，蒲公英不能替代（单节点更不可靠）。