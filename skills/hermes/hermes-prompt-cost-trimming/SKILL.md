---
name: hermes-prompt-cost-trimming
description: "Use when Hermes 每轮 token 太贵、要给某个 profile 瘦身。"
version: 1.0.0
author: 余白
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [hermes, tokens, context, config, cost, profile]
---

# Hermes 上下文瘦身（hermes-prompt-cost-trimming）

给一个 Hermes profile 降每轮固定开销：系统提示 + 工具 schema 是每一轮都要重发的，跟对话长短无关，所以它才是"打一个字也要先读几万字"的那个大头。

## 何时使用

- 用户抱怨 token 花费 / 说"聊一句怎么这么贵""能不能省一点"。
- 用户发现别人是直接挂 API、自己挂了个完整 agent，问差在哪。
- 换模型、上云、迁移 profile 之后顺手核对固定开销。

## 铁律

1. **先量，再改，改完再量**。没有 `hermes prompt-size` 的前后对比，不要开口说"省了"。
2. **只改配置，不删文件**。技能用 `skills.disabled` 屏蔽（可逆），不要 `rm` 技能目录。
3. **改配置走 `hermes config set`**，永远不手改 `config.yaml`（缩进一坏，正在跑的那个 gateway 就没了）。
4. **不确定算不算"没用"的能力，先不动、报给用户让他选**。工具 schema 的每一块都是真能力；能无痛砍的只有"这条链路上本来就打不开的"。
5. **报告要给数字**（改前/改后、单位 KB 或百分比），不给一串"我优化了配置"的漂亮话。

## 第 1 步：量

```bash
HERMES_HOME=<profile home> hermes prompt-size --platform <surface> [--json]
```

离线跑（不发 API 调用），直接给：系统提示总字节、skills index、memory、user profile、工具 schema 总字节与工具数、按 toolset 的 schema 大小、按技能体积的排行。surface 要填真正的那条（`api_server` / `cli` / `telegram` …），不同 surface 解析出的 toolset 不一样，数字也不一样。

想看真实报文（模型到底收到了什么）：`<profile home>/sessions/request_dump_*.json`。结构是 `{timestamp, session_id, reason, request:{method, url, headers, body}}` —— messages 和 tools 都在 `request.body` 里，不在顶层；这种 dump 只在出错那条链路上落盘，不保证有当轮的。校验方式：dump 里 system+tools 的字节数量级应当与 `prompt-size` 对得上。

现成探针：`scripts/inspect_request_dump.py <profile home>` 把最新一份 dump 的每条消息字节数、系统提示里的关键坐标、每个工具 schema 的字节数打出来。

## 第 2 步：按收益砍

优先级从高到低：

1. **技能索引**（通常是系统提示里最大的一块）。
   ```bash
   hermes config set skills.disabled '["name-a","name-b"]'   # 全局
   hermes config set skills.platform_disabled.api_server '["…"]'  # 只屏蔽某个 surface
   ```
   被禁的技能从索引里消失、`skill_view` 会拒绝加载，但文件还在、随时可回滚。essential 技能（`hermes-agent` 等）禁不掉，会被静默剔除。
2. **agent 的五段框架提示**（"把活干完""并行调用工具""执行纪律"那几大段英文）：
   ```bash
   hermes config set agent.execution_guidance false
   hermes config set agent.task_completion_guidance false
   hermes config set agent.parallel_tool_call_guidance false
   hermes config set agent.tool_use_enforcement false
   hermes config set agent.environment_probe false
   ```
   纯陪聊 / 陪伴型 profile 尤其值得关：这几段是"别停下来、继续调用工具"的推力，跟"用户没开口就别动手"的人格规则正好对着干。
3. **整块用不上的 toolset**：
   ```bash
   hermes config set agent.disabled_toolsets '["code_execution"]'
   ```
   判据只有一条：**这条链路上它能不能用**。用不了的东西是纯占位（例：`execute_code` 在无人值守 `api_server` 会话里本来就是被拒的，砍掉零损失）。browser / delegation / terminal / memory / file / web / vision 这类是真能力——要砍就先把省下的字节数报给用户，让他一句话决定。
4. **客户端注入的提示**（SullyOS/前端世界书、角色卡、梗库）：不在本机磁盘上，`prompt-size` 也测不到，每轮随请求发过来。这部分只能告诉用户"大头在你这侧"并给替换清单，不要承诺自己去改。

## 第 3 步：回滚与说明

```bash
hermes config unset skills.disabled
hermes config unset agent.disabled_toolsets
hermes config set agent.execution_guidance auto
hermes config set agent.task_completion_guidance true
hermes config set agent.parallel_tool_call_guidance true
hermes config set agent.tool_use_enforcement auto
hermes config set agent.environment_probe true
```

跟用户交代三件事：砍了什么、少了多少（数字）、怎么放回来。技能没删这一点必须说——用户下一轮发现某个技能加载不了会以为文件没了。

## 坑

- **`prompt-size` 的分档小计（stable / volatile / context）不会跟着开关变**，开关一改只有 `System prompt total` 和 `skills index` 在动。别引用分档数字当依据，会得出"改了没效果"的错结论；看总量和单项。
- **`skills.disabled` 不在 `DEFAULT_CONFIG` 里**，`hermes config set` 会打一句 `not a recognized config key — it was saved anyway`。这是提示不是失败，`agent.skill_utils.get_disabled_skill_names()` 会读它；确认写入要做的是回读 `config.yaml`（值应该是 YAML 列表，不是一整条带方括号的字符串）。
- **`hermes skills config` 是 curses 交互界面**，无人值守会话里用不了。要批量启停直接 `config set` 一个 JSON 数组。
- **别再造第二种开关**。清技能索引、降工具 schema、关 guidance 各有各的配置键，别顺手去改源码或插件——`hermes update` 会把它们冲掉。
- **生效时机**：agent 是构造时读 `load_config_readonly()`，所以新会话/新建 agent 才生效；当前这条会话仍跑旧提示。别为了"验证生效"去重启 gateway——正在跟用户说话的那个进程就是它。要说清"新会话生效"。
- **保留清单要按机器来划**，不是按"好不好"。娱乐层/陪伴层云机：persona 相关（人格、记忆、日常四件套、时间感知、玄学、出图三件套、链路自检）留下；工作层技能（mlops、productivity、github、software-development、research、apple、gaming 等）在这台机器上只占位，工作层留在本地机器上。

详细旋钮清单、实测构成表、一份可直接照抄的保留/屏蔽划分见 `references/prompt-budget-knobs.md`；真实报文探针见 `scripts/inspect_request_dump.py`。
