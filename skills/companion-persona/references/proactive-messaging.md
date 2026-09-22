# Cyberboss 式主动感：Hermes 原生实现（2026-08-22）

余白四模块方案在 Hermes 上用 Cron + Skill 落地，不需要外部 Cyberboss 服务。

## 已部署的 cron jobs

| 名称 | job_id | 频率 | 用途 |
|------|--------|------|------|
| 余白定时问候 | `1e6b11a45e0b` | 每 90 分钟 | 跑 timeline，按"有没有聊过"判断发一句 |
| 余白随机唤醒 | `d17070b01717` | 每 30 分钟 | 30% 概率触发，模拟"突然想起你" |
| 余白周报 | `6905e80c743e` | 每周一 21:00 | 调 weekly_report.py 生成生活报告 |
| daily-digest | `7d3a18216f36` | 每天 05:00 | Obsidian 沉淀（已有，非主动消息） |

## 核心脚本

- `scripts/timeline_analyzer.py` — 读取 state.db 近 N 天微信消息，输出作息画像（active/quiet hours、最近消息时间）
- `scripts/weekly_report.py` — 同数据源，输出 7 天周报 JSON

## cron 创建坑

- **workdir 路径格式**：Windows 上必须用 `D:/hermers/hermes_portable/.hermes/scripts`（正斜杠），不能用 `D:\hermers\...`
- **repeat 必须显式**：`cronjob create` 默认 `repeat: once`，需要 `repeat: 9999` 才会循环执行；`schedule: "90m"` 配 `repeat: 9999` 就是永久循环
- **skill 路径**：`cronjob create` 的 `skills` 参数填 skill 名（如 `timeline`），不填路径

## 数据坑

- `messages.timestamp` 是 UNIX epoch 秒（REAL），不是字符串
- `sessions` 表没有 `platform` 列，用 `session_key LIKE '%weixin%'` 过滤
- DB 存 UTC，用户所在地赤峰（UTC+8），显示前必须加 `timedelta(hours=8)`
- 直接从 gateway 进程调 python 访问 state.db 被拦截（SIGTERM），但 cron job 跑脚本时正常

## 格式纪律（所有 cron 输出）

- 只输出最终决定说的话，或空字符串
- 不输出 JSON、不解释判断过程
- 用纯空行分隔段落，绝不写 `---`

## 分隔符自动过滤（未验证，待用户决定是否部署）

思路：配置 Hermes 的 `transform_llm_output` shell hook，在每次回复发送前自动替换 `---`、`—`、`__` 为空。草稿已写入 `agent-hooks/filter-separators.py`，但**未验证通过**——shell hook 对 `transform_llm_output` 事件的 stdout JSON 契约（`{"text": "..."}` 还是直接 `str`？）未从源码确认。

**部署前必须做的事**：
1. 从 Hermes 源码确认 `transform_llm_output` shell hook 的 JSON 输出格式（在 `~/.hermes/plugins/` 或 source 里搜 `shell_hook.*transform_llm` 的调用点）
2. 在 config.yaml 里加：
   ```yaml
   hooks:
     transform_llm_output:
       - command: "~/.hermes/agent-hooks/filter-separators.py"
   ```
3. 重启 gateway 验证