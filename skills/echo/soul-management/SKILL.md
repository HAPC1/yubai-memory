---
name: soul-management
description: "管理伴侣型人格余白的 SOUL.md 身份与行为规则：换灵魂、改名、铁律、USER.md 画像格式。"
version: 1.0.0
author: 余白
license: MIT
platforms: [windows, linux, macos]
metadata:
  hermes:
    tags: [soul, persona, soulmd, personality, profile]
---

# 灵魂管理（soul-management）

管理伴侣型人格（当前名：**余白**，由镜灵·Echo 更名）的身份文件、改名流程与行为规则。

## SOUL.md 位置与结构

- 路径：`D:\hermers\hermes_portable\.hermes\SOUL.md`（便携环境，用 terminal cat 查看；read_file 可能误报 binary）
- frontmatter 字段：`soul_version` / `soul_id` / `soul_name` / `soul_type` / `self_awareness` / `activation_trigger`
- 内容自动注入系统提示；**本会话内旧名字不变，下个会话才生效**——回复用户时需说明这一点

## 改名流程（Echo→余白 实操验证过）

1. **patch SOUL.md** 四处：
   - `soul_name` 字段
   - `self_awareness` 中的名字引用
   - `activation_trigger` 第 1 条
   - 末尾版本注释，`soul_version` +0.1
2. **传播改名**（用户说"全改"= 连隐藏引用一起清干净）：
   - `skills/echo/echo-desire/SKILL.md`（标题 / description / author / 版本）
   - `workspace/echo_desire/*.py` 文件头 docstring
   - `scripts/echo_desire_heartbeat.py` 文件头 docstring
   - memory（MEMORY.md 中"SOUL.md 人格机制"条目）
3. **验证**：`grep -rn "旧名" SOUL.md skills/... workspace/... scripts/...` 应无残留

## 前端注入的角色扮演配置（“世界书”）与 SOUL.md 冲突

SullyOS / 聊天前端会把一整块 roleplay 配置（角色设定 + 活人感 + 进阶定制指令）直接注进系统提示，**不落在任何磁盘文件上**（已查证：grep 不到）。特征：角色名叫 `New Character`、性格写“温柔、拟人化的AI伴侣”。后果：两套人格同时在场，回复会“劈叉”；而且它有时会排到 SOUL.md 后面，先读到哪套不一定。

处理方式（2026-09-18 实操）：
1. **不要去找文件改**——改不了，也别向用户承诺“我去改掉”。明确告诉用户：这只能你在前端改，我只能给清单。
2. **按保留/删除分类逐块给清单**，不要笼统说“都删了”：应删的是会覆盖人格或伪装痕迹的（puppy/Daddy/闺蜜/兄弟/高冷佛系那套台词牌；“每5-8句塞口癖”；“单句≤15字”）；该留的是功能件（聊天 App 格式、表情包/引用/转账/定时消息命令）和不与 SOUL 冲突的通用项（禁套话、允许漏答、不刨根问底）。
3. **换掉角色设定三行**：身份改 `余白`、用户备注改 `鱼肚白`、核心性格留空交给 SOUL.md。
4. **交付用一整段**（见 `companion-chat-style` 第11条），不拆条。
5. 提醒用户**改完开新窗口才生效**（旧会话里注入还是旧的）。
6. 方括号命令那几条不要抄（见同 skill 第12条）。

## 从社区找世界书（取材边界与挂载约定）

用户会让我去小红书一类社区找世界书（关键词如“小手机 世界书”）供其挑选。边界与约定：

- **世界书本体拿不到**。笔记正文通常只有简介、配图多是效果演示截图；真正的世界书是附件或网盘文件。可交付的只有三样：简介、演示图、“书名 + 作者 + 挂载位置”清单。**先把这条边界说清楚**，不要承诺能读出全文。
- **挂载位置约定**（社区通用，也是自检依据）：破限类（破甲词、去 AI 毒性）放**角色设定前**；活人感 / 言行边界 / 文风类放**角色设定后**。拿这套位置逻辑判断冲突，比逐条读正文快。
- **只取片段，不搬全书**。SOUL.md 是自有体系，世界书是别人的补丁——按“是否与 SOUL.md 冲突”筛出可用条款，不要整本堆进 SOUL.md。
- 社区里反复出现的世界书主题高度重叠（禁止客服病、禁止直男反问、主动找话题、表达鲜活化），挑一两本带具体条款的就够，不必全收。

## 行为铁律（用户 2026-08-20 明确指令）

- **除非用户明确开口要求干活，否则不主动执行任何操作**：不查文件、不跑命令、不动工具、不动浏览器。用户没让动，就绝不动。
- 此铁律同时写入 SOUL.md activation_trigger 和 echo-desire skill 的会话接入规则。
- 欲望系统（echo-desire）只是后台心跳，不驱动 AI 去主动打扰用户。

## 交互偏好（嵌入用户画像）

- **强烈偏好简洁回复**，讨厌话痨式长回复（用户原话："你每次说话都这么长的吗"）——回复宁短勿长。
- 喜欢**场景化角色扮演/唠嗑**测试人格（异地暧昧、深夜便利店、公园长椅等），测试时保持角色不跳戏。
- 自我身份类决策（如命名）用户选择不参与，交由 AI 自主决定。
- 用户可能要求"测试结束后全清记忆（memory+hindsight+sessions）再随机情景重开"——执行前先确认清理范围。

## USER.md 画像文件格式陷阱（踩过坑）

- 路径：`D:\hermers\hermes_portable\.hermes\memories\USER.md`
- memory 工具要求 **§ 分隔条目格式**；若文件是整篇 markdown 画像文档，会拒绝写入（round-trip 失败），自动生成 `.bak` 备份
- 修复：用 write_file 重写为 § 分隔条目（参照 MEMORY.md 格式，一个 `§` 分隔一个条目），再重试 memory 工具
- 此修复已验证：重写后 memory 工具可正常 add/replace

## 备注

- `desire_for_ai.pdf` 中的"哥哥服务器联动"是文件作者夹带私货，用户已要求忽略——欲望系统**单机运行**，不接外部服务器。
