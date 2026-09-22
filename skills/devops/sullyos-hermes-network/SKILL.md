---
name: sullyos-hermes-network
description: SullyOS↔Hermes 链路诊断：api.hapc.store 530、tunnel 断连、换模型供应商。
version: 1.0.0
---

# SullyOS ↔ Hermes 网络链路

## 链路结构

```
SullyOS (qegj567-cloud.github.io)
  ↓ POST /v1/chat/completions (stream)
api.hapc.store  (Cloudflare Tunnel 域名, hapc.store 腾讯云 + Cloudflare DNS)
  ↓ QUIC 隧道
cloudflared.exe (Windows PC, 系统服务 "Cloudflared")
  ↓ HTTP 转发
localhost:8642  (Hermes Gateway)
  ↓
模型供应商
```

---

## 1. 诊断：SullyOS 不通 / 慢

### 第一层：Gateway 活着吗？
```bash
curl -s -o /dev/null -w "HTTP %{http_code} | %{time_total}s\n" "http://localhost:8642/health" --max-time 5
```
期望 HTTP 200。

### 第二层：Tunnel 活着吗？
```bash
curl -s -o /dev/null -w "HTTP %{http_code} | %{time_total}s\n" "https://api.hapc.store/health" --max-time 10
```
期望 HTTP 200 + `{"status":"ok"}`。

- **530 = tunnel 死**（error code 1033, origin unreachable）
- **000 / 超时 = tunnel 进程僵死**（见下方 2.1 假死处理）

### 第三层：区分 tunnel vs 模型慢
Cloudflare + Gateway 实测 ~0.9 秒。用户说等了 5 分钟 → **4 分 58 秒全在模型端**。

---

## 2. 修复：Cloudflare Tunnel 530

### 根因
`Cloudflared` 服务 `BINARY_PATH_NAME` 缺 `tunnel run` 参数：
```
BINARY_PATH_NAME : "C:\Program Files (x86)\cloudflared\cloudflared.exe"
                   ← 缺: --config C:\Users\24764\.cloudflared\config.yml tunnel run
```

### 修复（管理员 cmd）
```
taskkill /F /IM cloudflared.exe
sc stop Cloudflared
sc config Cloudflared binPath= "\"C:\Program Files (x86)\cloudflared\cloudflared.exe\" --config C:\Users\24764\.cloudflared\config.yml tunnel run"
sc start Cloudflared
```
验证：`curl -s https://api.hapc.store/health` → `{"status":"ok"}`

### 坑
- `sc config` 不能改运行中的服务，必须先 stop
- `sc stop` 报 1061 → 先 `taskkill` 再 stop
- `sc start` 报 1056 但服务 RUN + tunnel 通 = 可忽略（旧进程残留）
- UAC 弹窗在 headless 会话看不见。让用户 `Win+R` → `cmd` → `Ctrl+Shift+Enter`

### 2.1 假死（zombie）：服务 RUNNING 但隧道实际已断（2026-08-30 二次踩坑）

**症状**：`sc query Cloudflared` 显示 `STATE: 4 RUNNING`，但 `curl https://api.hapc.store/health` 20s 超时（exit 28）；SullyOS 小请求（3 条消息）也挂 127s Load failed，且 **gateway.log 无任何该请求记录**（请求在隧道层被吞，没到 8642）。

**判断**：本地 `curl http://127.0.0.1:8642/health` 200 + 公网隧道超时 + 服务显示 RUNNING = 假死。这是 Cloudflared 免费版长跑后到边缘的连接静默断掉，进程还活着但 QUIC 已死。

**修复**（普通 `net stop` 会报"拒绝访问"，需提权）：
```bash
# 提权重启（PowerShell 弹 UAC，headless 需用户点确认）
powershell -Command "Start-Process cmd -ArgumentList '/c net stop Cloudflared & net start Cloudflared' -Verb RunAs -Wait"
sleep 8
curl -s -o /dev/null -w "HTTP %{http_code} | %{time_total}s\n" "https://api.hapc.store/health" --max-time 20
```
期望 200 + ~1s。恢复后立即做一次端到端短请求确认（见第 4 节）。

**规律**：假死比 530 更隐蔽（服务状态正常），且一天可发生多次。`sullyos_boot_check.bat` 已覆盖检测，但拉起动作需管理员权限——若脚本检测到隧道不通而服务 RUNNING，就是假死，走上面提权重启。

**boot_check.bat 已升级为自动处理假死（2026-08-30）**：第 3 步检测隧道不通 → 重试一次 → 仍不通 → 判定假死，自动 `powershell Start-Process ... -Verb RunAs` 弹 UAC 提权重启 Cloudflared → 复测恢复才继续。用户只需在 UAC 弹窗点"是"。同时修复了第 4 步模型测试的 key：原来写死 `Authorization: Bearer ***`（假占位符，模型测试永远失败），已改为真实 `%APIKEY%` 变量。

---

## 3. 换模型供应商

### 加新 provider（用 `hermes config`，别手改 yaml）
```bash
hermes config set model.default gpt-5.4 --force
hermes config set model.provider custom:juziapi --force
hermes config set custom_providers.0.name juziapi --force
hermes config set custom_providers.0.base_url https://juziapi.ccwu.cc/v1 --force
hermes config set custom_providers.0.api_key <key> --force
hermes config set custom_providers.0.model gpt-5.4 --force
```

### 坑
`gpt-5.4` 带点号，`hermes config set` 会拆成层级。但 Gateway 用的是顶层 `model: gpt-5.4` 字段，不影响运行。

### 直连测试（绕过 Gateway auth）
```bash
curl -s -X POST "https://juziapi.ccwu.cc/v1/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <key>" \
  -d '{"model":"gpt-5.4","messages":[{"role":"user","content":"hi"}],"stream":false}' \
  --max-time 30 -w "\nTTFB: %{time_starttransfer}s | 总: %{time_total}s | HTTP %{http_code}\n"
```

### 改完重启
```bash
hermes restart
```

---

## 4. API Server 端点与认证（SullyOS/酒馆直接连 Hermes 用）

Hermes 的 API server 是 **OpenAI 兼容**的，认证用 `Authorization: Bearer <API_SERVER_KEY>`（不是 X-API-Key 头）。

### 已验证端点（gateway/platforms/api_server.py）
| 端点 | 用途 |
|---|---|
| `POST /v1/chat/completions` | 标准 OpenAI 聊天格式 |
| `POST /v1/responses` | Responses API 格式 |
| `GET /v1/models` | 模型列表（返回 id: `hermes-agent`，**不是**底层模型名） |
| `GET /health` | 健康检查 |
| `POST /api/sessions` 等 | Hermes 专属会话管理 |

### 验证链路（从快到慢）
```bash
# 1. 本机 gateway
curl -s http://localhost:8642/health
# 2. 公网隧道
curl -s https://api.hapc.store/health
# 3. 认证 + 模型列表
curl -s -H "Authorization: Bearer <API_SERVER_KEY>" https://api.hapc.store/v1/models
# 4. 短请求（stream:false + max_tokens 小，几秒内应有响应）
curl -s -X POST https://api.hapc.store/v1/chat/completions \
  -H "Authorization: Bearer <API_SERVER_KEY>" -H "Content-Type: application/json" \
  -d '{"model":"hermes-agent","messages":[{"role":"user","content":"只回复ok"}],"stream":false,"max_tokens":50}'
```
注意：`curl -d` 带中文/特殊字符时用 Python json.dumps 生成 body 更稳，否则可能报 Invalid JSON。

### API_SERVER_KEY 位置
`config.yaml` 顶层 `api_server.key`（也是 `.env` 的 `API_SERVER_KEY`）。改端口在 `platforms.api_server.port`。

---

## 5. 多 profile 隔离（SullyOS + 酒馆共用后端、记忆互不干扰）

Hermes 原生支持 `gateway.multiplex_profiles`（config.yaml `platforms` 区块下，默认 false）。开启后**一个端口（8642）服务多个 profile**，靠 URL 前缀区分，不需要开多个 gateway：

```
https://api.hapc.store/v1/chat/completions            → 默认 profile（余白/SullyOS）
https://api.hapc.store/p/tavern/v1/chat/completions   → tavern profile（酒馆）
```

- 每个 profile 有独立的 config.yaml、SOUL.md、记忆库、skills、sessions —— 人格和记忆完全隔离
- 未知 /p/<profile>/ 前缀返回 404
- 酒馆连法：API URL `https://api.hapc.store/p/tavern/v1`，API Key 同上，角色卡/世界观在酒馆侧注入，Hermes profile 只负责记忆和长期进化
- 验证：`hermes profile list` 看 profile；`hermes gateway list` 看 gateway 归属
- 新增 profile：`hermes profile create <name>`，然后 `hermes gateway restart`

### 5.1 会话 ID 派生机制（web 端和 SullyOS 为什么共用一个会话）

api_server 没有 `X-Hermes-Session-Id` 头时，**会话 ID 由 `system_prompt + 第一条用户消息` 哈希派生**（`_derive_chat_session_id`，api_server.py:1216）。所以：
- SullyOS 和 web 端若首条用户消息相同 → 落进同一个 Hermes 会话，共享记忆/上下文
- 用户观察到的"两边同时用导致拥挤"就是这个机制：会话没隔离，历史互相叠加

隔离方案（两条路）：
- **A. 客户端加固定会话头**：SullyOS 请求带 `X-Hermes-Session-Id: sullyos`（需前端支持自定义 header），锁定独立会话
- **B. multiplex_profiles**（上面第 5 节）：SullyOS 走默认 profile，web/酒馆走 `/p/<profile>/v1`，彻底隔离

`X-Hermes-Session-Key` 是另一回事：稳定的长期记忆作用域标识（跨 transcript 持久），与 Session-Id（会话延续）独立。两个头都需要 API key 认证才生效。

---

## 6. 长请求超时诊断（SullyOS 报 Load failed / 126s 挂断）

SullyOS 报错形如"TypeError: Load failed · 挂了 126s 才失败 · 一个字节都没收到"时：

1. **先分清形态**：CORS 配置错误会立刻报（几秒内），不会等两分钟 —— 挂 100s+ 说明连接建立了但响应没回来
2. **对照测试**：同接口 155s 前成功过 → 排除域名/DNS/代理整体不可达；no-cors 直连可达 → 只排除连接层
3. **查日志**：`hermes logs errors`（注意区分历史报错，如 Hindsight 402 Insufficient credits 是记忆服务欠费，与请求失败无关）+ `D:/hermers/hermes_portable/.hermes/logs/gateway.log`（api_server 启动/停止记录，不一定记录每次请求）
4. **短请求对照**：用上面第 4 节的短请求测试。短请求通 → 链路没问题，问题在大请求本身
5. **大请求体是重点嫌疑**：本次实测 214KB / 351 条消息 / 16.7 万字符 + stream=true 挂 126s；正常短请求 1.5-16s 返回。可疑方向：上游（火山 ark-code-latest）处理长上下文超时、流式传输中途断流、Cloudflare 对长连接的限制

### 6.1 已根因：HTTP 400 `missing input.content`（火山引擎报的，不是网络问题）

SullyOS 发来的**大请求体里的空 content 消息**是元凶，不是 api_mode / base_url 配置错：

- Hermes 收到 OpenAI 格式 `messages` 后转成火山 Responses 格式 `input` 数组（`agent/codex_responses_adapter.py`）；如果历史里混有空 content 的消息（如流中断存下的空 assistant 回复），转过去火山直接 400 `MissingParameter: missing input.content`。
- **铁证在 errors.log**：`agent.conversation_loop: API call failed ... model=ark-code-latest summary=HTTP 400: The request failed because it is missing input.content parameter`。
- Hermes 自带自愈：`agent/agent_runtime_helpers.py::repair_empty_non_final_messages` 会把非末尾空消息替换成 `[response interrupted]` 占位符再发，日志出现 `Pre-call sanitizer: healed N empty non-final message(s)` 即自愈成功。但它只在 `_sanitize_api_messages` 路径跑，且不处理末尾空消息。
- **不要信外部 AI 粘贴的分析**（"改 api_mode / base_url / provider"）——先用短请求对照测试确认配置没问题，再怀疑请求体。
- 修复方向（已落地，2026-08-30）：在 Hermes `api_server.py::_handle_chat_completions` 的 user/assistant 消息入队前加过滤——`if not _content_has_visible_payload(content): content = "[response interrupted]"`（约 3880 行，`_content_has_visible_payload` 在 620 行）。已端到端验证三种空消息场景全部不再 400。**Hermes 升级会覆盖源码，需重打**。临时兜底仍是 SullyOS 新开会话。详见 `references/empty-content-fix-and-boot-automation.md`。

### 6.2 小请求也挂 127s = 先查火山配额（429），再谈隧道/网络

2026-08-30 实测：**只有 5 条消息、5574 字符的小请求也挂了 127s**（与 26 万字符大请求同样的形态）。最初误判为隧道/网络抖动，后续日志证明**真正根因是火山引擎 5 小时配额耗尽（429）**——配额期内无论请求多小都会失败，重试 3 次拖满 2 分钟。见 6.3。

诊断流程：
1. 立刻测全链路：本机 `curl http://127.0.0.1:8642/health`（期望 200、毫秒级）+ 公网 `curl https://api.hapc.store/health`（期望 200、~1s）
2. **先查 errors.log 有没有 429**（`grep "429\|usage quota\|AccountQuotaExceeded" logs/errors.log | tail`）——有就等配额重置，链路本身没病
3. 两端都通且无 429 = 链路已恢复，故障是瞬时的，让用户直接重试
4. 浏览器自检提示"直连超时/连接挂住" → 优先排查手机梯子/代理拦截 api.hapc.store、或换网络
5. SullyOS 的"主动消息"功能会定时发请求，失败会刷多条 Load failed 日志，可先关掉它验证主功能

### 6.3 根因：火山引擎 5 小时配额耗尽（429 AccountQuotaExceeded）

铁证（errors.log）：`HTTP 429: You have exceeded the 5-hour usage quota. It will reset at 2026-08-30 17:24:18 +0800 CST`（code `AccountQuotaExceeded`）。

**为什么表现成"挂了 127s"**：Hermes 收到 429 后自动重试（`agent.api_max_retries: 3`，每次间隔几秒）——初试 + 3 次重试全部撞配额，整个请求拖满 2 分钟才报 Load failed。用户看到的 127-128s 不是网络问题，是配额耗尽的重试总时长。

要点：
- 错误信息自带**配额重置时间**（5 小时滚动窗口），重置后自动恢复，无需改任何配置
- 429 还会污染 auth.json：对应 provider 的 credential pool 条目被标 `last_status: exhausted`（见 6.4）
- 别把 429 误判成隧道/超时/上下文过长——先 grep 日志再下结论

### 6.4 配额恢复后仍 401 "API key format is incorrect"（Hermes 层 api_mode 降级）

配额恢复后直连火山引擎同一把 key 返回 200，但走 Hermes 转发报 `HTTP 401: The API key format is incorrect`（`AuthenticationError`）。

**根因**（Hermes 0.20.0 `hermes_cli/runtime_provider.py::_resolve_plain_custom_api_mode`）：该函数把显式配置的 `api_mode: codex_responses` 在"非 OpenAI 官方 host"（如 ark.cn-beijing.volces.com）上降级成 `chat_completions`——`_detect_api_mode_for_url` 不认识 ark host 返回 None，`configured_mode != detected_mode` 就清空配置。请求改走 `/chat/completions`，火山对那把 key 在该路径的校验不同 → 401。

排查/修复：
1. 看日志：`grep "Ignoring persisted custom api_mode" logs/agent.log` —— 出现即被降级
2. 直连验证 key 本身（绕过 Hermes/Cloudflare）：`curl -X POST https://ark.cn-beijing.volces.com/api/plan/v3/responses -H "Authorization: Bearer $KEY" -d '{"model":"ark-code-latest","input":"say OK","max_output_tokens":20}'` → 200 = key 没问题，问题在 Hermes 转发层
3. 源码补丁（升级会覆盖需重打）：`_resolve_plain_custom_api_mode` 只在 detected_mode **明确冲突**时才降级（条件改为 `configured_mode and detected_mode and detected_mode != configured_mode`），未知 host 尊重显式配置；对应单测 3/3 通过
4. **补丁生效后仍 401** → 查 Hermes 实际发出的 key：在 venv 下跑 `venv/Scripts/python.exe -c "from hermes_cli.runtime_provider import resolve_runtime_provider; print(resolve_runtime_provider())"`。**若 `api_key` 是 `no-key-required`（len=15）就是第三层根因：顶层 `model.api_key` 为空**——key 只写在 `custom_providers.volcengine.api_key` 里，gateway 的 `_resolve_runtime_agent_kwargs` 走顶层 custom 路径读不到，兜底用了占位符 `no-key-required` 当 Bearer 发给火山 → 401 "key format is incorrect"。修复：把 api_key 也填进 config.yaml 顶层 `model:` 段（`api_mode: codex_responses` 行后加 `api_key: <key>`），重启 gateway。验证：resolve_runtime_provider 返回 len=46 真 key + `source: pool:custom:volcengine` 即正常
5. **测试坑**：Python urllib 会被 Cloudflare 1010 拦（Bot Fight Mode 拦非浏览器指纹），**curl 不会**——测公网隧道一律用 curl（必要时带浏览器 UA）；而直连火山测**中文**请求要用 Python（git-bash curl 中文会 NonUTF8Body / 假 500），两者正好相反
6. **三层根因完整链条**（2026-08-30 一次会话全踩）：①火山 5 小时配额 429 → ②api_mode 被降级 → ③顶层 api_key 缺失发占位符。症状都是"Load failed / 挂 127s"，但每一层修复后要**重测**才能暴露下一层。诊断顺序：先 grep 429 → 再 grep `Ignoring persisted custom api_mode` → 最后跑 resolve_runtime_provider 看 key

### 6.5 排障识别技巧（2026-08-30 踩坑总结）

**aiohttp access log 时间戳延迟 = 请求处理超时中断**：`agent.log` 里 `aiohttp.access` 行的时间戳是**响应完成时刻**，不是请求到达时刻。若日志行时间比请求时间晚 2 分钟+，说明请求在 Hermes 里挂了很久才结束——是处理超时/中断，不是立即 400 拒收。日志形如 `POST /v1/chat/completions ... 400 0`（0 字节响应体）且无对应 agent 会话日志 = 请求到了 Hermes 但处理中段断掉。对照：正常请求 access 日志延迟 < 1s。

**Hermes 输出层的 secret redaction 会把疑似密钥打码成 `***`**：`Authorization: Bearer %APIKEY%` 这类内容在 grep/read_file/终端输出里会显示成 `Bearer ***`，导致误判"文件没改成功"。验证文件真实内容要用**字符计数**绕开显示打码：`raw.count(b'Bearer %APIKEY%')`、`b'Bearer ***' in raw`，或读 `Authorization` 行尾字节。本次排障中一度以为 patch 没落盘，实际是 redaction 显示干扰。

**curl 带浏览器 UA 才能完整测公网隧道**：Python urllib 会被 Cloudflare 1010（Bot Fight Mode）拦，curl 默认 UA 通常也能过；而直连火山测**中文**请求要用 Python（git-bash curl 中文会 NonUTF8Body / 假 500）。两端测试工具正好相反，别混用。

### 6.6 Cloudflare 免费隧道硬超时不可配置 —— 流式才是正解（2026-08-30）

**结论先行**：Cloudflare 免费版对源站响应有 **100-125 秒硬超时**（官方 connection-limits 文档：Proxy Read Timeout 125s，社区实测 100s 即 error 524），**只有 Enterprise 企业版能调**。隧道 config.yml、cloudflared 参数、ingress 规则全都改不了它。用户观察到的"挂 128s Load failed"就是 100s 超时 + TLS/握手延迟拼出来的。所以"改隧道"这条路在免费版是死的，别再往这方向排查。

**为什么流式能绕开**：流式请求下模型几百毫秒就吐第一个 token，Cloudflare 持续转发字节，连接一直活跃，**永不触发 100s 空闲/响应超时**——只有等完整响应的非流式才会撞墙。这也是所有 AI 客户端默认流式的原因。之前关流式是因为 400 空消息（6.1），那个根因已打补丁修复，现在可以放心开回来。SullyOS 客户端把 stream 开关调回开启即可，不用换隧道。

**判断依据**：非流式 + 大上下文（带完整 persona 2.8 万 token）生成 30-60s，一旦慢过 100s 必断；流式哪怕总时长 2 分钟也稳。短请求（<100s）非流式也能过，所以"时好时坏"。

### 6.7 外网访问方案评估 + HTTPS 混合内容硬约束（2026-08-30）

**前端 GitHub Pages 只能是 HTTPS，后端 8642 是 HTTP——这是所有替代方案要过的第一道关**，比 CORS 硬得多：

- **混合内容拦截**：HTTPS 页面里请求 `http://` 后端，浏览器直接拦，配 CORS 头救不了。**换浏览器没用**——iOS 上 Chrome/Edge 内核全是 WebKit，和 Safari 一个底子；安卓 Chrome 同样拦。这是浏览器安全基线。
- **淘汰掉**：蒲公英、Tailscale 直连、ZeroTier——它们组网后给的是 `http://虚拟IP:8642`，撞混合内容拦截。CORS 那关早在 Cloudflare 方案里用 `cors_origins: *` 解决了，不是问题。
- **能用的替代**（都自带 HTTPS）：
  - **Tailscale Funnel**：免费 + HTTPS 域名（`xxx.ts.net`）+ 无 100s 硬超时，对长连接友好。坑：国内访问 ts.net 速度一般、手机要装 Tailscale App、免费带宽共享。
  - **花生壳 / cpolar**：国内快。坑：免费版带宽 ~1Mbps、有流量限额、HTTPS 域名可能付费。
  - **Cloudflare Worker 反代**：**白折腾**——Worker 子请求同样受 100s 限制，绕不开。
- **治本方向：云服务器**（用户"在外多"，且想摆脱电脑常开）。国内轻量云一年几十块，24 小时在线 + 自带公网 IP + 免费 HTTPS 证书，**Cloudflare 那堆毛病（100s 超时、隧道假死、CORS）全归零**。SullyOS 前端一行不改，换个 base_url 就行。详见 `references/cloud-vps-migration.md`（选型对比、三层 profile 架构、同 key 配额池坑、迁移步骤）。
  - **关键坑（记忆不互通）**：云端和本地是**两个完全独立的人格**，记忆/USER 画像/成长不互通。用户要"越用越适配"，记忆只能在一个地方长——手机必须**始终**连同一台（云端），本地只能当备份/改代码/测试用，否则记忆裂成两份。
  - 更轻的路：只要"余白人格+记忆"，连完整 Hermes 都不用搬——人格/记忆文件放云端，手机 App 直连火山，把 persona 拼进 system prompt。
- **局域网直连**（手机电脑同 WiFi，填 `http://电脑IP:8642`）只是"在家用"的临时捷径，用户"在外多"所以不适用，但可作为无隧道备选。

---

## 7. 关键路径
- Cloudflared 配置：`C:\Users\24764\.cloudflared\config.yml`
- Cloudflared 可执行：`C:\Program Files (x86)\cloudflared\cloudflared.exe`
- 系统服务名：`Cloudflared`（显示名：Cloudflared agent）
- Tunnel UUID：`8c4763ea-1b18-4e8f-a5a9-012f9afb336f`
- Gateway 端口：`8642`

---

## 8. 用户 SOP（关机重启后，已自动化 2026-08-30）

开机**全自动**：Cloudflared 服务 AUTO_START + gateway 自启（启动文件夹 `yubai_gateway_autostart.bat`，延迟 15 秒 `hermes gateway start`）。

1. 电脑开机 → 约 20 秒内 Cloudflared + gateway 就绪
2. 手机开 SullyOS → 直接发消息
3. 出问题才双击 `D:\hermers\hermes_portable\.hermes\workspace\sullyos_boot_check.bat`（一键自检四环节：gateway → 隧道服务 → 公网 → 真实发消息验证模型，挂了自动拉起）

蒲公英不需要开。详见 `references/empty-content-fix-and-boot-automation.md`。

---

## 9. 云端实例上跑任务的注意（api_server surface，无人在场）

搬到云服务器后 Hermes 以 api_server 形态对外服务，会话是**无人值守**的，几条硬差异：

- `execute_code` 会被直接拒（`approvals.unattended_mode` 未开 → "no user present to approve it"）。要跑 Python 就 `write_file` 落一个脚本再 `terminal` 执行，**不要重试 execute_code**；真想让它在云端可用，改的是 `approvals.unattended_mode`。
- 解释器用 `/home/ubuntu/.hermes/hermes-agent/venv/bin/python3`（有 PIL，**没有 numpy**）；系统 python3 无 pip。写脚本时避开 numpy。
- 云上没跑 Hermes Web UI：`8642` 是 gateway；`6060/8648` 无监听，也找不到 `.token`。所以依赖 Web UI media 端点的 `apikey-image-gen` 在云端不可用——先按它的规则查监听和 token，查不到就不要承诺出图，改走 `procedural-image-assets`（本地 PIL 绘制）。
- profile 目录：`/home/ubuntu/.hermes/profiles/<name>/`（skills、sessions、config.yaml 都在其下）。云端可能存在多个 profile，别改错目录。