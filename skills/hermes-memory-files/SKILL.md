---
name: hermes-memory-files
description: "Fix memory write refusals: USER.md drift, §-delimited."
version: 1.0.0
author: Hermes curator
license: MIT
platforms: [windows, linux, macos]
metadata:
  hermes:
    tags: [hermes, memory, maintenance, user-profile, drift]
---

# Hermes 记忆文件维护（USER.md / MEMORY.md）

Hermes 的记忆工具（`memory`）要求记忆文件是 **§ 分隔的条目格式**。当文件被外部工具（patch、write_file、手工编辑、并发会话）写成整篇 markdown 文档时，memory 工具会拒绝写入并报 round-trip 错误。本技能记录识别与修复流程。

## 触发条件

`memory` 工具报错，出现以下任一特征：
- `Refusing to write USER.md: file on disk has content that wouldn't round-trip through the memory tool`
- `Resolve the drift first — either rewrite the file as a clean §-delimited list of entries`
- 报错附带 `drift_backup` 路径（如 `USER.md.bak.<timestamp>`）

## 修复步骤

1. **定位文件**：记忆文件在 `hermes_portable\.hermes\memories\` 下，USER.md 与 MEMORY.md 平级。
2. **读取内容**：⚠️ `read_file` 可能把这些文件误判为 binary（"Binary file - cannot display as text"）——即使它们其实是 UTF-8 文本。改用 `terminal` 的 `cat` / `file` 命令查看真实内容与编码。
3. **重写为 § 分隔格式**：用 `write_file` 把内容改写成若干条目，条目之间用单独一行的 `§` 分隔。参考 MEMORY.md 的现有格式（`## 标题` 后接正文，条目间空行 + `§`）。
4. **压缩冗余**：memory 工具有字符上限（user 1375 / memory 2200）。重写时合并重叠条目、删过时内容，给新条目腾空间。
5. **用 memory 工具重试**：`memory(action=add, ...)`。若还想顺手加新条目，用 `operations` 批量（remove/replace 腾空间 + add 新增，原子应用）。
6. **验证**：成功返回 `success: true` 即修复完成。

## 关键格式要求

- 记忆文件必须是 § 分隔的条目列表，每条一个主题（`## 标题` + 正文），**不能**是单一整篇 markdown 文档（哪怕有 frontmatter 和分区标题）。
- 用户画像（USER.md）适合存：身份、作息、沟通偏好、边界、待补充信息——每条独立。
- 环境笔记（MEMORY.md）适合存：工具路径、版本、工作流要点——每条独立。

## 陷阱

- **备份文件**：memory 工具报错时会自动存 `USER.md.bak.<timestamp>`，内容与原始漂移文件一致，可作内容来源。
- **不要用 patch 修记忆文件**：`patch` 是漂移的来源之一。修好格式后，后续更新一律走 `memory` 工具。
- **字符预算**：重写后若仍超限，用 `memory` 的批量 operations 一次完成（replace 压缩 + add 新增），比多次单操作稳。
- **replace 匹配不到**：Windows 文件是 CRLF（`\r\n`），工具内比较用 LF，整段多行 old_text 会匹配失败报 `no entry matched`。old_text 用**短的唯一子串**（如某条目尾句），不要贴整段。
- **重复条目合并**：同一主题反复 add（如多次记生辰）会迅速撑爆预算。重写文件时把重复条目合并成一条，同时压缩操作指令类的长正文。
- 用户的 USER.md 可能被用户本人手工改写成整篇画像——这是本类问题的常见诱因，不奇怪，按流程修即可。
- 注意 `read_file` 对 .md 的二进制误判也可能在**读操作**时发生（不是只有写才触发）——一律用 terminal `cat` 兜底。

## 关联

- `companion-persona` skill：用户要求"别主动更新用户画像，只有明确要求才动"。
- `obsidian-memory-sync` skill：Obsidian 本地 REST API 已确认在 `D:\YuBai` 仓库可用（2026-08-21 验证），沉淀脚本走 API 而非 write_file；旧 vault `Documents/Obsidian Vault` 已废弃。
