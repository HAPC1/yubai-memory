---
name: timeline
description: 时间感知：读取用户近期微信聊天记录，生成作息规律和时间模式分析，判断当前是否适合主动发消息。
version: 1.0.0
author: 余白
license: MIT
---

# Timeline 时间感知

调用 `timeline_analyzer.py` 读取 state.db 中用户近期微信消息，返回作息时间模式。

## 用法

```
python D:\hermers\hermes_portable\.hermes\scripts\timeline_analyzer.py 30
```

参数：分析天数，默认 30。

## 输出字段

| 字段 | 含义 |
|------|------|
| active_hours | 用户通常活跃的小时列表（北京时间） |
| quiet_hours | 用户通常静默的小时列表（睡觉/不在） |
| now_hour | 当前北京时间小时 |
| last_user_message | 最后一条用户消息时间 |
| hours_since_last_user_message | 距离用户最后一条消息的时长（小时） |
| most_active_day | 最活跃的一天 |

## 余白使用规则

cron 触发后先跑脚本，拿到结果再判断：

1. 如果 `now_hour` 在 `quiet_hours` 里 → 不发消息，睡觉不打扰
2. 如果 `hours_since_last_user_message` < 2 → 刚聊过，不发
3. 如果 `hours_since_last_user_message` > 6 且不在 quiet 时段 → 可以考虑发一句
4. 其他情况 → 静默，下次再说