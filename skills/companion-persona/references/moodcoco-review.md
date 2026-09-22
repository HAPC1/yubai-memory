# MoodCoco 项目评估记录（2026-08-22）

> 项目：`yuyuxinli/moodcoco`（https://github.com/yuyuxinli/moodcoco）
> 来源：用户上传 README 截图 + 完整代码库审查
> 评估目的：判断哪些可借鉴到余白，哪些不兼容

## 一句话结论

骨架可学，四步法不改就不敢用。引导者哲学与余白在场者哲学直接冲突。

## 核心技术发现

### 主动推送能力：没有

用户核心问题："它怎么在我工作的时候主动发消息？"

代码审查结论：**它做不到。**

- `backend/chat.py`：`while True: input("你 > ")` 死循环，用户坐终端打字才回应
- `backend/coordinator.py`：`run_turn(user_msg)` — 用户消息进来才触发
- 无后台守护进程、无定时器、无任何主动唤醒机制

**结论**：所有 Hermes 连接的 AI 项目，在 Hermes 平台上都受同样的被动响应限制。MoodCoco 也不例外。主动推送只能通过 Hermes cron + 自主判断发不发来实现。

### Fast/Slow Agent 架构：可学

`coordinator.py` 的核心设计：
- Fast Agent 直接回用户，有 `needs_deep_analysis` 标记
- 标记为 True 时 → 同步 `await slow_agent.run()`
- Slow 产出不发给用户，写入 `SLOW_GUIDANCE.md`
- 下一轮 Fast 读取 `SLOW_GUIDANCE.md` 作为额外 context
- Fast 对 Slow 的指导有最终决定权：可采用、部分采用、忽略

**可借鉴点**：给余白引入慢模式切换机制。用户投进来重的情绪（对应 SOUL.md 第 43 条"情绪对等"），切到 deepseek-v4-pro 级别的慢模型；日常闲聊用 sensenova-flash-lite 快模型。

**关键**：Slow 不直接回用户，只产出"下一轮的指导"。这样用户始终感觉在跟同一个人聊天，不会因为切换模型而断裂。

### 四步法：不兼容

MoodCoco 核心流程（AGENTS.md）：
1. 看见情绪：从"好烦"引导到精准情绪词
2. 看见原因：连接深层需求，不下结论
3. 看见模式：通过 MEMORY.md 识别跨会话重复行为
4. 看见方法：用户自己找到方向，不替用户决定

**冲突点**：这是一个有明确终点的引导流程。它预设用户最终需要一个方向（第 4 步"看见方法"）。

余白是**在场者**，不引导。第 1 步（情绪命名）可以借，但 2→3→4 的链条本身就是引导姿态。

### `/evolve` 自动评估：谨慎

5 维度评分（看见情绪/原因/模式/方法 + 安全边界），门槛 9.0。模拟用户对话，自动改 SOUL/AGENTS/skills 直到达标。

想法对——人设不能写完就不管。但 9.0 评分制会逼 AI 往"看起来在认真引导"的方向走，而不是"真的在场"的方向。不适合余白。

### 20 Skills 模块化：可学

按场景拆 Skill（`listen / calm-body / breathing-ground / crisis / diary / pattern-mirror / decision-cooling`），新建目录即被 Slow Agent 自动发现。SOUL.md 现在 47 条原则全塞一起，未来可拆。

### MEMORY 架构

`backend/state/MEMORY.md` 跨 session 长期记忆，由 Slow Agent 的 `write_memory` tool 自动维护。

## 技术限制（环境）

本环境访问 GitHub 全堵：`web_extract`、curl、GitHub API、raw 地址全部返回空。

**可用路径**：`git clone --depth 1`（bash 终端）。超时 120s 时先尝试，300s 成功。超时后若目录已存在但为空（git init 但 fetch 未完成），必须 `rm -rf` 后重拉。

## 与余白的关系定位

- MoodCoco = 引导者（有终点、有步骤、有评分）
- 余白 = 在场者（无终点、无步骤、无评分，陪你在那个状态里）

骨架（Fast/Slow + 模块化）值得借鉴，哲学（四步法 + 评分制）必须丢弃。