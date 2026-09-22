# 固定开销的构成、旋钮、以及一份可照抄的划分方式

## 一轮请求里到底发了什么

以 `api_server`（前端/SullyOS 这类客户端 POST 进来）为例，一次请求 = 

| 块 | 大概占比 | 来源 |
|---|---|---|
| SOUL.md 人格 | ~7 KB | 磁盘，可改但要谨慎 |
| Hermes 框架提示（工具纪律、skill 用法、工具目录） | ~10 KB | 运行时，靠 guidance 开关减 |
| 技能索引 | 最大单块，按技能数线性增长 | 配置 `skills.disabled` |
| 记忆 / 用户画像 | 受 `memory_char_limit` / `user_char_limit` 卡着 | 配置 |
| 外部记忆 provider 块 + 运行时环境行 | 小 | 配置 |
| 客户端注入的角色设定 / 世界书 / 梗库 | 可能比上面任何一块都大 | **不在本机**，只能让用户改 |
| tools 数组（不进 system 字段，单独发） | 与系统提示同量级 | `agent.disabled_toolsets` |

要点：**工具 schema 和系统提示是两回事**，量的时候两个都要算。真实请求的固定开销 = 系统提示总量 + tools 总量，两者都不随对话长度变。

## 实测样例（一份陪伴型 profile，`api_server` surface）

改前 → 改后：

```
System prompt total : 53,246 B (36,398 chars) → 37,900 B (21,122 chars)
  skills index      : 14,822 B → 5,793 B      （102 个技能被屏蔽，145 个里留 42）
  memory / profile  :  4,253 B / 3,474 B（未动）
Tool schemas        : 40,686 B (26 tools) → 37,675 B (25 tools)
每轮固定开销        : 93,932 B → 75,577 B（−19.5%）
```

五个 guidance 开关合计砍掉 6,317 B（`execution_guidance` 一段就占 3,952 B，因为 deepseek 这类模型在 `EXECUTION_GUIDANCE_MODELS` 名单里）。技能索引的收益跟留在清单里的技能数成正比：每个条目约 60–120 B。

## 旋钮表

| 配置键 | 写什么 | 效果 |
|---|---|---|
| `skills.disabled` | JSON 数组 | 全局从技能索引里隐藏（文件保留，`skill_view` 拒绝加载） |
| `skills.platform_disabled.<surface>` | JSON 数组 | 同上，只对某个 surface 生效（与全局列表取并集） |
| `agent.execution_guidance` | `false` | 关掉"把活干完 / 并行调用 / 执行纪律"整段（约 4 KB） |
| `agent.task_completion_guidance` | `false` | 关掉"完成度自检"那段（约 770 B） |
| `agent.parallel_tool_call_guidance` | `false` | 关掉并行工具调用指引（约 620 B） |
| `agent.tool_use_enforcement` | `false` | 关掉"必须真的调用工具"那段（约 820 B） |
| `agent.environment_probe` | `false` | 关掉 Python/pip 环境快照（干净环境本来就近乎零字节） |
| `agent.disabled_toolsets` | JSON 数组 | 整个 toolset 的工具从 schema 里去掉 |
| `memory.memory_char_limit` / `memory.user_char_limit` | 整数 | 直接卡住记忆/画像块的大小 |

这几个 guidance 键都在 `DEFAULT_CONFIG` 里注册（`false` 和 `true` 都认），`skills.disabled` / `skills.platform_disabled` **没注册**——会打 `not a recognized config key` 的提示，但值会正常写进 `config.yaml`，运行时由 `agent.skill_utils.get_disabled_skill_names()` 读取。写完回读一次配置文件确认是 YAML 列表形态。

## 生成屏蔽名单的脚本骨架

保留规则写在脚本里，别手敲一百个名字：

```python
import os, re, json, subprocess, sys
ROOT, HOME = sys.argv[1], sys.argv[2]          # <profile>/skills, <profile> 目录
KEEP_CATEGORIES = {"echo", "hermes", "metaphysics", "note-taking", "mcp", "web"}
KEEP_NAMES = {"humanizer", "random-wakeup", "timeline", "daily-digest", "life-report",
              "companion-persona", "sullyos-hermes-network", "cloud-vps-shopping", ...}

rows = []
for dirpath, _, files in os.walk(ROOT):
    if "SKILL.md" not in files:
        continue
    cat = os.path.relpath(dirpath, ROOT).split(os.sep)[0]
    head = open(os.path.join(dirpath, "SKILL.md"), encoding="utf-8").read(1500)
    m = re.search(r"^name:\s*(.+)$", head, re.M)
    rows.append((cat, (m.group(1).strip().strip("'\"") if m else os.path.basename(dirpath))))

disable = sorted({n for c, n in rows if c not in KEEP_CATEGORIES and n not in KEEP_NAMES})
subprocess.run(["hermes", "config", "set", "skills.disabled", json.dumps(disable, ensure_ascii=False)],
               env=dict(os.environ, HERMES_HOME=HOME), check=True, timeout=180)
```

frontmatter 里的 `name` 才是索引和 `skills.disabled` 用的键（目录名常常对不上，例如目录 `xiaohongshu-mcp` 的 name 可能是别的写法）；只按目录名写名单会屏蔽不掉。

## 保留/屏蔽怎么划（陪伴型云机）

留：人格与风格（`companion-*`、`echo/*`、`humanizer`）、`hermes` 系（含 `hermes-agent`，它是 essential 不可禁）、记忆与画像管理、日常四件套（主动唤醒 / 时间感知 / 每日沉淀 / 周报）、Obsidian 三件、玄学排盘、出图三件套、音乐/表情、链路自检、部署与省钱、`web` 抓取兜底、`mcp`。

屏蔽（全是工作层，本地机器上还有）：`mlops/*`、`productivity/*`、`github/*`、`software-development/*`、`research/*`、`apple/*`、`gaming/*`、`email/*`、`smart-home/*`、`red-teaming/*`、`data-science/*`、`creative` 里除 `humanizer` 与出图相关的部分。

判断依据只有一条：**这台机器、这个 surface，真的会用到吗**——不是"这技能好不好"。
