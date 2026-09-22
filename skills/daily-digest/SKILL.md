---
name: daily-digest
description: 每日将 Hermes 微信端对话沉淀到 Obsidian vault 用。
version: 1.0.0
author: 余白
license: MIT
---

# 每日对话沉淀 → Obsidian

从 `state.db` 按日切出微信端对话，通过 Obsidian Local REST API 写入日期笔记（YYYY-MM-DD.md），失败则落本地后备。由 Hermes cron 每天 05:00 触发。

## 前置条件

- Obsidian Local REST API 已启用
- `~/.hermes/scripts/daily_digest.py` 已就位
- `hermes cron create` 已注册 daily-digest job
- `session_reset.mode: none`

## 核心坑

### 1. SQLite 查询条件

`sessions` 表无 `platform` 列，平台信息在 `session_key`（格式 `agent:main:weixin:dm:xxx`）；`messages.timestamp` 是 REAL UNIX epoch 秒（非字符串）；没有 `created_at` 列。

```sql
SELECT m.role, m.content, m.timestamp
FROM messages m JOIN sessions s ON s.id = m.session_id
WHERE m.role IN ('user','assistant')
  AND s.session_key LIKE '%weixin%'
  AND m.timestamp >= ? AND m.timestamp < ?
ORDER BY m.timestamp ASC
```

```python
from datetime import datetime, timezone
dt = datetime.strptime("2026-08-21", "%Y-%m-%d").replace(tzinfo=timezone.utc)
start, end = dt.timestamp(), dt.timestamp() + 86400
```

### 2. cron 脚本路径

`hermes cron create --script` 必须是相对路径，基于 `$HOME/.hermes/scripts/`（非 workspace）。注册命令：
```
hermes cron create "0 5 * * *" --name daily-digest --script daily_digest.py --no-agent
```

### 3. 写入后备

Obsidian API 失败时自动写入 `D:\YuBai\YYYY-MM-DD.md`，API 恢复后自动索引。

### 4. API 端点

`POST http://127.0.0.1:27123/api/v1/files/YYYY-MM-DD.md`
Headers: `Authorization: Bearer <token>` + `Content-Type: application/json`
Body: `{"title": "...", "content": "..."}`

## 排障

| 症状 | 原因 | 解决 |
|------|------|------|
| "Script path must be relative" | 用了绝对路径 | 脚本放 `$HOME/.hermes/scripts/`，用纯文件名 |
| 查不到消息 | 用了 created_at 字符串 | timestamp 是 epoch 秒 |
| Obsidian 收不到 | API 不通 | 确认插件开启、vault 路径正确 |
| 终端 exit 49 | 审批超时 | 用 `hermes cron run <job>` 触发 |

## 相关文件

- `scripts/daily_digest.py`
- `D:\YuBai\` — Obsidian vault
- `D:\hermers\hermes_portable\.hermes\state.db`
