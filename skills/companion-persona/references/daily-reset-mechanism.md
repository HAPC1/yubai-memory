# 每日会话重置机制（Daily Session Reset）

用户曾疑惑"为什么微信端每天 reset，把昨晚的事忘了"。根因在此。

## 配置位置

`D:\hermers\hermes_portable\.hermes\config.yaml` 第 634-637 行：

```yaml
session_reset:
  mode: both          # "daily" / "idle" / "both" / "none"
  idle_minutes: 1440  # 24小时无活动即重置
  at_hour: 4          # 每天凌晨4点强制切断
```

**当前状态**：`mode: both` —— 每日4点重置 + 24小时闲置重置，哪个先到就切。

## 机制说明

- 定义在 `hermes-agent/gateway/session.py` 的 `SessionEntry` 类
- 关键字段：`was_auto_reset`（布尔）、`auto_reset_reason`（`"daily"` 或 `"idle"`）
- `_should_reset()` 方法判断：如果 `entry.updated_at < today_reset`，返回 `"daily"`，触发重置
- 重置后：旧 session 标记 `session_reset` 结束，新 session 从零开始，`prev_session_id` 指向上一个
- `sessions.json` 里可以看到历史：`was_auto_reset: true`, `auto_reset_reason: "daily"`

## 关闭方法

把 `mode` 改为 `"none"`，微信端会话永不主动切断，靠 compression 管上下文。

```yaml
session_reset:
  mode: none
```

改完后需 `/restart` 或 `/reset` 生效。

## 记忆三层架构

| 层 | 作用 | 跨日存活 | 容量 |
|----|------|----------|------|
| 会话上下文 | 当前对话流 | ❌（被 daily reset 切断） | 受模型窗口限制 |
| Memory | 持久用户事实（profile + notes） | ✅ | 2200 字符（profile 1375） |
| Hindsight | 语义记忆（每2轮自动写入） | ✅ | 有容量上限 |
| Session history | state.db 里的完整历史 | ✅ | 90天保留 |

**关键洞察**：session 被 reset 后，memory 和 hindsight 不会丢——但前提是内容被主动写入了这些层。如果对话中没有触发写入，重置后上下文就真的没了。

## 用户的 D 方案（2026-08-21 确认）

用户选择方案 D：**永不重置 + 每日 Obsidian 沉淀**。

- `session_reset.mode: none`
- Obsidian vault：`C:/Users/24764/Documents/Obsidian Vault/`
- 计划：cron 每天凌晨5点，读昨天会话 → 写 Obsidian 结构化笔记（带日期、情绪和弦、关键摘要）
- vault 中已有 `Echo笔记.md`、`鱼肚白测试.md`

## 排查命令

```bash
# 看今天是否被自动重置
grep -A5 "was_auto_reset" D:/hermers/hermes_portable/.hermes/sessions/sessions.json

# 看 reset 配置
grep -A3 "session_reset" D:/hermers/hermes_portable/.hermes/config.yaml

# 看 gateway 是否 running
cat D:/hermers/hermes_portable/.hermes/gateway_state.json
```
