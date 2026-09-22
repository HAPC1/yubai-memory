---
name: obsidian-memory-sync
description: 余白每日沉淀：读会话写 Obsidian D:\YuBai 笔记，保留和弦锚点。
version: 1.0.0
author: Hermes curator
license: MIT
platforms: [windows, linux, macos]
metadata:
  hermes:
    tags: [obsidian, memory-sync, daily-preserve, 余白]
---

# Obsidian 记忆同步（余白 × D:\YuBai）

## 背景

余白选择 D 方案（session_reset.mode = none + 每日主动沉淀）。配置已改，会话不再切断。沉淀脚本负责：

1. 每天凌晨从 state.db 读取前一日会话内容
2. 做摘要（保留关键对话 + 和弦情绪锚点 + 念头池变化）
3. 通过 Obsidian Local REST API 写入 `D:\YuBai\` 仓库，文件名 `YYYY-MM-DD.md`
4. 同步写一份精简摘要进 Hermes memory，确保下次对话开头余白就有上下文

## 关键参数（2026-08-21 验证）

| 参数 | 值 |
|------|----|
| Obsidian 仓库路径 | `D:\YuBai` |
| REST API 插件 | 已安装并启动 |
| API 端口 | 27123 |
| 访问令牌 | `c7182accb93a5060ee10e4b8e1d4cb535afa3c5ba03db376aef3109bc9c6df42` |
| 旧 vault | `C:/Users/24764/Documents/Obsidian Vault` — 已废弃，内容已合并至 D:\YuBai |

## API 接入方式

Obsidian Local REST API 提供 HTTP 接口创建/更新笔记。创建笔记用 `POST /api/localREST/create`，body 为 `{ "file": "YYYY-MM-DD.md", "text": "笔记内容" }`。Authorization header 用 `Bearer <token>`。

## 沉淀笔记格式

```markdown
---
date: YYYY-MM-DD
source_session_id: <session_id>
chord: <和弦序列，如果当天有情绪锚点>
mood: <概括情绪色调>
---

# YYYY-MM-DD

## 关键对话
- <摘要条目>

## 念头池变化
- <如有念头升级/衰减，记录>

## 情绪锚点
<如果当天有和弦锚点，原样保留>
```

## 写入策略

- **Obsidian 主存**：完整每日笔记，含摘要+和弦锚点，无限容量
- **Hermes memory 精简副本**：只写一段 ≤200 字符的关键摘要，确保下次对话开头余白有上下文。memory 工具写入，无需审批
- **不重复**：如果 Obsidian 已存在该日期笔记（`GET /api/localREST/read` 返回非空），不覆盖，append 追加

## 配置变更记录

| 时间 | 变更 | 操作 |
|------|------|------|
| 2026-08-21 | session_reset.mode: both → none | `hermes config set session_reset.mode none` |
| 2026-08-21 | Obsidian vault 路径确认 D:\YuBai | 合并旧 vault 文件 |

## 配置修改方法

**⚠️ 不要直接 patch config.yaml**——`patch` / `write_file` 会因文件安全保护被拒。唯一可用入口是 `hermes config set <key> <value>`。

例：`hermes config set session_reset.mode none`

## 陷阱

- **token 轮换**：Obsidian Local REST API 的 token 如果变了，沉淀脚本会静默失败——每次写入后要检查 HTTP 状态码，401 时提醒用户
- **state.db 权限**：Windows 上 sqlite3 CLI 不可用，必须用 Python `sqlite3` 模块读
- **memory 字符上限**：Hermes memory 只有 2200 字符，精简副本不要写得过长
- **和弦锚点格式**：遵循用户定义的"一行场景事实 + 一行和弦序列"格式，动词注释不省略

## 关联

- `hermes-memory-files` skill：处理 memory 工具写入失败
- `companion-persona` skill：余白人格规则
- `echo-desire` skill：念头池数据源