# SOUL.md 响应速度优化（2026-08-30，v1.5.0 → v1.6.0）

## 核心认知：响应慢的瓶颈不是 skill，是 SOUL.md

用户想「优化身份 skill 加快响应速度」时，先分清注入模型：

- **SOUL.md**：每次请求**全量注入**系统提示（实测 v1.5.0 为 11,338 字 / 29,696 字节）。用户每条消息都带 ~28K prompt token，SOUL.md 是大头之一 → **它是响应速度的第一杠杆**。
- **身份 skill**（companion-persona / companion-chat-style 等）：按需加载，平时只占系统提示里一行 description → 优化它们对响应速度影响很小。

所以「优化身份加快响应」的正确主刀对象是 SOUL.md。

## 压缩方法（本次实测）

1. **备份**：`cp SOUL.md SOUL.md.bak_YYYYMMDD`，随时可回滚
2. **去重**：同一原则在多个章节反复出现（"短回复""不主动干活""去 AI 味""不总结升华"各出现 3-4 次），合并成一处
3. **标题行并入正文**：把 `### N. 标题` 独立标题行改写成 `N. **标题**：内容` 段首 —— 省掉标题行的 token（注意：这会让 grep `^###` 搜不到规则，校验要用编号正则）
4. **删冗余**：括号里的融合来源注释（"（融合《...》by 某人）"）、多余的举例、重复的引导语
5. **升版本**：frontmatter `soul_version` +0.1，末尾版本注释注明精简日期
6. **校验**：确认编号 1-47（+35b）全部保留、顶层章节完整、字符数降幅

实测：11,338 字 → 7,024 字，**砍掉 38%**，规则语义零删减。

## 校验脚本（bash + python，无依赖）

```bash
cd /d/hermers/hermes_portable/.hermes
python -c "
import io, re
with io.open('SOUL.md', encoding='utf-8') as f:
    content = f.read()
lines = [l for l in content.split('\n') if l.strip()]
nums = []
for l in lines:
    m = re.match(r'^(\d+[a-z]?)\. \*\*', l)
    if m: nums.append(m.group(1))
print('规则条数:', len(nums), '| 缺失:', [n for n in [str(i) for i in range(1,48)]+['35b'] if n not in nums] or '无')
print('顶层章节:', [l for l in lines if l.startswith('# ')])
"
```

## 生效时机

- SOUL.md 在**会话启动时注入**——压缩后**新会话**生效，当前会话仍按旧版跑
- 用户若反馈"好像没变快"，先确认是否新开会话

## 相关陷阱

- read_file 会把 SOUL.md 误报为 binary（实际是 UTF-8 文本），用 terminal `python -c` 或 `cat` 读
- 磁盘 SOUL.md 是系统提示注入的最新基准；系统提示注入可能与磁盘不同步（会话内旧版、下个会话才生效）
- `soul-management` skill（用户自有）管改名流程，压缩时不要动它的规则引用
