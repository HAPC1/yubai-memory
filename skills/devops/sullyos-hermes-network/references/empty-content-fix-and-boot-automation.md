# 空消息补丁落地 + 开机自启自动化（2026-08-30）

## 1. 空消息过滤补丁（已落地并验证）

之前 6.1 节把「过滤空 content 消息」列为修复方向之一，本次已实际落地。

### 补丁位置
`D:\hermers\hermes_portable\hermes-agent\gateway\platforms\api_server.py`

- `_content_has_visible_payload(content)` 定义在 **620 行**——判定 content 是否有可见载荷（字符串非空 / 列表含非空 text 或 image part）
- `_normalize_multimodal_content` 定义在 **502 行**——None → ""（空串），所以 normalize 后可能是空串/空列表
- `_handle_chat_completions` 的 user/assistant 消息循环在 **3865 行**附近

### 补丁内容（在 normalize 之后、append 之前插入）
```python
if not _content_has_visible_payload(content):
    content = "[response interrupted]"
```

### 验证结果
- 9 组 `_content_has_visible_payload` 边界用例全过（空串 / None / 纯空格 / 空列表 / 空 text part / 图片 part 等）
- 3 组端到端（经公网隧道）全过：
  - 单条空 assistant → 正常返回
  - 多条混合空消息 → 正常返回
  - 首条消息即空 → 正常返回
- 结论：之前会触发火山 400 `missing input.content` 的场景现在全部被兜住

### 注意
- **Hermes 升级会覆盖源码**，400 复发时需重打补丁
- 环境里没有 pytest（`python -m pytest` 报 No module named pytest），完整回归跑不了；靠最小 import 脚本 + 端到端 curl 验证

## 2. 超时 / 重试配置（已调）

```bash
hermes config set providers.custom.request_timeout_seconds 90
```
- 重试机制由 `agent.api_max_retries` 控制，**默认就是 3**，无需再开（config.yaml 第 14 行）
- 超时从 `providers.<provider_id>.request_timeout_seconds` 读；custom provider 的 provider_id 就是 `custom`（不是 `custom:volcengine`）
- 改完 `hermes gateway restart` 生效

## 3. 开机自启自动化（SOP 升级）

旧 SOP（第 8 节）要求手动「开 Hermes Agent」。现已全自动：

- **Cloudflared 服务**：本来就 AUTO_START，无需操作
- **Hermes gateway 自启**：`gateway_autostart.bat` 复制到启动文件夹
  `C:\Users\24764\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup\yubai_gateway_autostart.bat`
  逻辑：延迟 15 秒后 `start /min hermes gateway start`

### 新增文件（workspace）
- `sullyos_boot_check.bat` — 一键自检：gateway → 隧道服务 → 公网 api.hapc.store → 真实发消息验证模型，四环节任一挂了自动拉起
- `gateway_autostart.bat` — gateway 自启脚本（已复制进启动文件夹）
- `SullyOS使用SOP.md` — 完整操作手册 + 排查表

### 全自动开机流程
1. 电脑开机 → Cloudflared + gateway 约 20 秒内自动就绪
2. 手机开 SullyOS → 直接发消息
3. 出问题才需要双击 `sullyos_boot_check.bat`

## 4. 关键验证结论（防重复踩坑）

- **「新开会话」不一定瘦身**：SullyOS 把历史存在客户端，13.5 万字符 / 24 条消息是 SullyOS 原样 POST 上来的 body，跟 Hermes 自己的记忆窗口（走 X-Hermes-Session-Id 加载 state.db）是两套东西。要瘦身只能在 SullyOS 客户端限条数或清历史。
- **非流式也会超时**：关 stream 只是减少长连接断开的概率，大请求（十几万字）照样撞 Cloudflare 免费隧道 ~128s 硬超时，报 Load failed。
- **curl -d 带中文**：inline shell 里带中文/特殊字符容易「Invalid JSON in request body」，用 Python subprocess + json.dumps 生成 body 最稳。
