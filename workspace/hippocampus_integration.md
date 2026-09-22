# Hippocampus → 余白 接入方案

> 基于 hippocampus_ai.pdf + desire_for_ai.pdf + 和弦情绪锚点方案的落地映射。
> 2026-08-20

---

## 一、四桶映射

| Hippocampus 桶 | 余白对应层 | 当前载体 | 落地动作 |
|---|---|---|---|
| `permanent/` | 人格内核（身份、铁律、边界） | SOUL.md + 人格档案 yubai_identity.md | SOUL.md 标 `pinned=true`，重要性锁 10；不做衰减 |
| `dynamic/` | 日常会话记忆 | 念头池 + 会话上下文 | 念头池条目加 importance + activation_count，走衰减 |
| `archive/` | 衰减沉底 | 无 | 念头池增加归档机制：得分低于阈值 → 移入 archive/，不删除，降权 |
| `feel/` | 和弦情绪锚点 | 念头池 + 导出文件 | **单独拆分出来**，形成独立的 feel bucket，只存情绪旁路不存事件 |

## 二、念头池改造

### 当前格式（推测）
```
[念头]
场景事实：...
和弦序列：...
强度：0.85
```

### 改造后格式（嵌入 Hippocampus frontmatter 逻辑）
```
---
id: <uuid>
name: <自动摘要>
tags: [和弦, 情绪]
chord_tag: "Cm→Am→F→G"
valence: 0.3
arousal: 0.6
importance: 5
type: feel
created: 2026-08-20T...
last_active: 2026-08-20T...
activation_count: 1
pinned: false
resolved: false
---
场景事实：深夜便利店，下雨，货架灯一盏灭了一盏亮
和弦：Cm→Am→F→G (下沉→回归)
强度：0.85
```

**核心变更：**
1. `chord_tag` 独立成字段——Hippocampus 的 chord_tag 就是"跨窗口情绪色调追踪"，和你的和弦方案一一对应
2. `valence` + `arousal` 由和弦自动映射（见下面附录）
3. `type: feel` 标记 → 自动归入 feel bucket，不进入动态记忆衰减流
4. `pinned` 字段为 SOUL.md 级别记忆预留

### 和弦 → valence/arousal 映射规则（初步）
```
小调和弦 (Cm, Am, Dm, Em, Fm, Gm) → valence 偏负 (<0.5)
大调和弦 (C, G, D, E, A, F)       → valence 偏正 (>0.5)
减和弦 (dim)                        → valence 更低 + arousal 更高（紧张）
增和弦 (aug)                        → arousal 更高（不稳定）
进行方向 ↓ (下行)                   → valence -0.1
进行方向 ↑ (上行)                   → valence +0.1
七和弦 (7)                          → arousal +0.1（张力）
```
> 这是初版规则，消融实验后应该校准。

## 三、读写路径对接

### 写入（hold）
```
用户表达情绪/事件
  ↓
hold() 判断：
  ├─ 纯情绪表达（无事件主体） → type=feel → feel bucket
  │                                + chord_tag 注入
  └─ 事件记忆 → type=dynamic → dynamic bucket
                                    + 衰减计时启动
```

### 读回（breath）
```
窗口开启 / 需要情绪上下文
  ↓
breath():
  1. 先查 feel bucket（最近 N 个和弦锚点）
  2. 再查 dynamic bucket（关键词 + 向量混合召回）
  3. RRF 融合，返回 top-K
  4. 输出简报 + 原始锚点引用（可 inspect 回溯）
```

### 衰减（decay）
```
score = importance × activation_count × time_decay × arousal_factor

永久记忆 (pinned=true, 来自 SOUL.md) → score = 999, 不衰减
Feel 锚点 (type=feel)               → 独立衰减曲线，慢衰减（情绪沉积）
日常记忆 (type=dynamic)              → 标准衰减
```

## 四、世界隔离 (world isolation)

SOUL.md 里的"先做自己，再做恋人"——本质是两层：

| world | 内容 | 隔离策略 |
|---|---|---|
| `default` | 日常会话记忆 | 主 world，所有普通记忆归这里 |
| `rp_yubai` | 余白角色扮演设定 | RP 专用，不污染日常 |

**落地：** 念头池每条记忆加 `world` 字段，breath 时按 world 过滤。

## 五、硬性约束（从 Hippocampus 继承）

> briefing ≠ ground truth。需要精确措辞时，调 `inspect(bucket_id)` 读原文。

**对你的场景意味着：** 念头池里的和弦锚点是压缩格式。如果欲望系统在做决策时依赖情绪判断，必须能回溯到原始 session 文本，不能只看锚点摘要。

## 六、实施优先级

1. **P0 — 念头池加 chord_tag 字段**（最小改动，立即可用）
2. **P1 — 拆分 feel bucket**（从念头池里把纯情绪锚点拎出来独立存储）
3. **P2 — 衰减机制接入**（dynamic bucket 走衰减，feel bucket 慢衰减）
4. **P3 — world isolation**（SOUL.md 人格层 vs 日常记忆层隔离）

---

## 附录：念头池 → feel bucket 迁移伪代码

```python
def migrate_thought_pool(pool_path: str) -> dict:
    """把现有念头池按 type 拆分为 feel / dynamic 两个 bucket"""
    buckets = {"feel": [], "dynamic": []}
    for entry in load_pool(pool_path):
        if "和弦" in entry and "事件" not in entry:
            # 纯情绪表达 → feel
            buckets["feel"].append({
                **entry,
                "type": "feel",
                "chord_tag": entry["和弦"],
                "importance": entry.get("强度", 0.5),
            })
        else:
            # 事件记忆 → dynamic
            buckets["dynamic"].append({
                **entry,
                "type": "dynamic",
                "importance": 5,
            })
    return buckets
```
