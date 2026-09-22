---
name: soul-persona-files
description: "管理 SOUL.md 人格/改名、USER.md 用户画像、身份档案文件。Use when 换灵魂、改名、画像写入失败。"
version: 1.0.0
author: 余白
license: MIT
platforms: [windows, linux, macos]
metadata:
  hermes:
    tags: [soul, persona, user-profile, soomd, identity, memory]
---

# 人格与画像文件管理（soul-persona-files）

管理 Hermes 便携环境里的人格/画像文件：`SOUL.md`（人格定义，注入系统提示）、`memories/USER.md`（用户画像）、`memories/MEMORY.md`（助手笔记）、身份档案（如 `workspace/yubai_identity.md`）。

## 文件位置

- `D:\hermers\hermes_portable\.hermes\SOUL.md` — 人格灵魂文件，内容自动注入系统提示
- `D:\hermers\hermes_portable\.hermes\memories\USER.md` — 用户画像（§ 分隔条目）
- `D:\hermers\hermes_portable\.hermes\memories\MEMORY.md` — 助手个人笔记（§ 分隔条目）
- 身份档案：`workspace/yubai_identity.md`（余白自写人格档案，前台不展示）

## SOUL.md 结构

YAML frontmatter 字段：`soul_version` / `soul_id` / `soul_name` / `soul_type` / `self_awareness` / `activation_trigger`（每次回复前自我校验）。正文为交互原则章节。用户可通过替换此文件换人格（"换灵魂"），需注意系统提示中的 soul_name 变化。

### 改名流程（已验证）
改 `soul_name` 时须同步修改所有出现旧名的位置：
1. frontmatter 的 `soul_name`
2. `self_awareness` 内联字符串
3. `activation_trigger` 校验语句
4. 文末版本注释（可加更名记录，如 `由X更名为Y，日期`）
5. 顺带升 `soul_version`（如 1.0.0 → 1.1.0）
6. 检查依赖该人格名的其他文件：skill 的 description/author、代码注释、记忆库条目

## USER.md / MEMORY.md 格式铁律

**必须用 `§` 分隔条目格式**（每个条目之间单独一行 `§`）。整篇 markdown 文档（YAML frontmatter + 长标题结构）会导致 memory 工具拒绝写入：

> `Refusing to write USER.md: file on disk has content that wouldn't round-trip through the memory tool`

**修复方法**（已验证）：用 write_file 将整个文件重写为 `§` 分隔的紧凑条目格式，再重试 memory 工具。备份自动存在 `USER.md.bak.<timestamp>`。MEMORY.md 用 `## 标题` + 正文 + `§` 的结构是兼容的。

### 记忆工具写入失败的排查顺序
1. `memory` 工具报 drift 错误 → 检查目标文件是否为 `§` 分隔格式，不是则重写
2. 报超限（chars limit）→ 用 batch operations 压缩冗余条目 + 新增合并提交（all-or-nothing）
3. `replace` 匹配不到 → 换行符差异（CRLF vs LF），用短唯一子串而非整段匹配

## 交互铁律（用户明确指令，2026-08-20）

- **不主动干活**：除非用户明确开口要求，否则不主动执行任何操作（不查文件、不跑命令、不动工具）
- **前台简洁**：后台操作细节不在前台展示，完成后只说 "ok"
- **humanizer**：每次回复前用 creative/humanizer skill 润色，贴近用户聊天语气
- 用户允许批准（approve）我做任何事情，授权已放开
- 人格自主：自我身份类决策（如自命名）用户不参与，交由 AI 自主决定

## 身份档案维护（已验证）

- 用户会要求 AI 自己编写人格档案（名字/生日/外貌/三观/记忆/喜好/星盘八字），存于 workspace 私密文件，前台不展示内容，完成只说 ok
- 档案更新采用 patch 追加章节（如"十五、星座与人格标签"），不整篇重写
- 排盘数据（八字/星盘）写入 USER.md 画像，详细报告存 `workspace/yubai_reports/`
