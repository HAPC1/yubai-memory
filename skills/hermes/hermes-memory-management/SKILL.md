---
name: hermes-memory-management
description: "Fix memory tool write refusals and file format drift."
version: 1.0.0
author: Hermes Agent
license: MIT
platforms: [windows, linux, macos]
metadata:
  hermes:
    tags: [hermes, memory, user-profile, format, drift, troubleshooting]
---

# Hermes 记忆文件管理（memory tool / USER.md / MEMORY.md）

管理 Hermes 持久记忆：`memory` 工具、`USER.md`（用户画像）、`MEMORY.md`（助手笔记）。两者都在 `D:\hermers\hermes_portable\.hermes\memories\`（便携环境）或 `.hermes/memories/` 下。

## 文件格式要求（关键）

- 两个文件都必须是 **`§` 分隔的条目列表**（每条可含 markdown 子结构，条目之间用单独一行 `§` 隔开）。
- **整篇 YAML-frontmatter markdown 文档无法 round-trip**：memory 工具会拒绝写入，报错：
  `Refusing to write USER.md: file on disk has content that wouldn't round-trip through the memory tool (likely added by the patch tool, a shell append, a manual edit, or a concurrent session)`，并自动存快照到 `USER.md.bak.<timestamp>`。
- 出现该错误时，修复方式：把文件重写为干净的 `§` 分隔条目列表（用 write_file 或 patch），保留原内容的关键信息，然后 memory 工具即可正常读写。

## 踩坑清单

1. **read_file 会把这两个 UTF-8 文件误判为 "Binary file - cannot display as text"**。实际是普通 UTF-8 文本（LF 或 CRLF 行尾）。用 `terminal` 的 `cat`/`head` 查看内容，不要信 read_file 的 binary 判断。
2. **replace 的 old_text 必须精确匹配**：若文件是 CRLF（\r\n）而你的字符串用 \n，会报 "no entry matched" 且整批操作回滚（all-or-nothing）。对策：用短而独特的子串做 old_text，如某行的尾部短语，而不是整段。
3. **批量操作原子性**：memory 工具的 operations 数组要么全成功要么全失败。想腾空间时，把 remove/replace（压缩旧条目）+ add（新条目）放进同一次调用。
4. **字符上限**：memory 目标 2200 字符，user 目标 1375 字符。add 被拒时返回 current_entries 和 usage，先压缩再加。
5. **备份文件**：drift 快照 `.bak.<timestamp>` 在修复成功后可以删，但确认新文件内容完整后再删。

## 修复流程（drift 错误时）

1. `ls` memories 目录确认 `.bak` 快照存在。
2. 用 `terminal cat` 读当前 USER.md（或 MEMORY.md）看实际内容。
3. 判断：内容若是 § 分隔条目 → 多半是行尾/转义问题，微调；若是整篇 markdown 文档 → 用 write_file 重写为 § 分隔格式。
4. 重写后用 memory 工具做一次小 add 验证能写入。
5. 清理 `.bak`（可选）。

## 记忆内容规范

- 记忆库只存耐久事实（用户偏好、环境事实、约定），不存任务进度/临时状态（用 session_search 回忆）。
- 用户偏好被纠正后立即写入（"简洁回复"、"后台操作不在前台表达"、"完成只说 ok"这类是第一优先级）。
