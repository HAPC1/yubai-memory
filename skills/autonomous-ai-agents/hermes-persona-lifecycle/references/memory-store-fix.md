# memory 工具 round-trip 拒绝写入错误（issue #26045 guard）

## 症状

`memory` 工具写 USER.md/MEMORY.md 时返回：

```
Refusing to write USER.md: file on disk has content that wouldn't round-trip
through the memory tool (likely added by the patch tool, a shell append, a
manual edit, or a concurrent session). A snapshot was saved to
D:\hermers\hermes_portable\.hermes\memories\USER.md.bak.<timestamp>
```

## 根因

- memory 工具期望记忆文件是 **`§` 分隔的简洁条目列表**（每条一个 `## 标题` + 短内容，条目间用单独一行 `§`）
- 当文件是整篇 markdown 画像文档（YAML frontmatter + 表格 + 长段落，如用户画像 2100+ 字符）时，工具无法安全往返解析 → 拒绝写入
- 触发来源：patch 工具局部改、shell append、外部编辑器直接改写、或曾经用 write_file 写过整篇文档

## 诊断要点

- `read_file` 可能误报 `Binary file - cannot display as text`——文件实际是 UTF-8 文本。用 `file <路径>` 确认真实编码（输出 `Unicode text, UTF-8 text`）
- 对比正常文件格式：MEMORY.md 用 `§` 分隔条目；异常文件 USER.md 是完整 markdown 文档

## 修复步骤

1. 备份文件已在错误信息中给出（`USER.md.bak.<timestamp>`），保留不删
2. 读取原文件全部内容（可用 `cat`，read_file 可能误报 binary）
3. 用 `write_file` **整体重写**为 `§` 分隔条目格式（不要用 patch 局部修）：
   - 每条 `## 标题` + 简短内容
   - 条目之间用单独一行 `§`
4. 先做一次 `memory(action=add, ...)` 验证写入往返正常
5. 之后即可正常增删改

## 预防

- 对记忆文件的任何修改一律走 memory 工具；必须整体重写时用 write_file 且保持 `§` 分隔格式
- 大段画像类内容（作息、工作、兴趣、情绪模式等）入库前压缩为条目式短句，控制总字符量在限额内
- 用户要求"更新用户画像"时：如果 add 报超限，用 operations 批量 replace 压缩旧条目 + 添加新条目，而不是加长文档
