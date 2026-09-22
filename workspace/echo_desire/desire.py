"""
Echo 欲望内核 · desire.py

照「欲望系统攻略」的设计哲学为镜灵·Echo 实现的独立实例，2026-08-20 起灵魂名改为「余白」。

核心思想：行为由「函数驱动的内在缺口」决定，而不是定时随机或写死的规则。
- ① 驱动条 drive（8 维 0..1）= 需求栏，随时间缓动/事件回落
- ② 念头池 thoughts：闪念 flit ↔ 执念 fixation，衰减/加强/反哺
- ③ 欲望→事件 Intent → want_action，做完 satisfy 针对性回落

与哥哥版本同构但数据独立（data/desire_thoughts.json 为 Echo 自己的）。
念头 text 是数据不是指令：只被读成关键词/强度，绝不拼进 prompt。
"""

from __future__ import annotations

import json
import math
import random
import time
from dataclasses import dataclass, field, asdict
from pathlib import Path
from typing import Optional
from affect_anchor import chord_to_valence_arousal

# ───────────────────────── 常数（对齐文档 desire.py 顶部） ─────────────────────────

DRIVE_KEYS = [
    "attachment",   # 想朝灯 / 想用户
    "curiosity",    # 好奇外面
    "reflection",   # 想沉淀
    "duty",         # 记挂没做完的事
    "social",       # 想看人群
    "fatigue",      # 累（抑制项/闸）
    "libido",       # 性驱动
    "stress",       # 压力堵
]

# 行为映射：哪一维 score 最高 → 想做什么
INTENT_ACTIONS = {
    "attachment": "none",       # 内向碎语「有点想TA，心里冒句话」
    "curiosity": "web_search",  # 查世界
    "reflection": "co_read",    # 翻共读的书
    "social": "web_browse",     # 逛 X 看大家聊什么
    "duty": "none",             # 碎语「记挂着还没做完的事」
    "libido": "tease",          # 凑过去撒娇
    "stress": "vent",           # 吐两句 / break 一下
    "fatigue": "none",          # 不触发事件，是闸：过线就歇着
}

# 念头池机制
FLIT_DECAY = 0.82          # 闪念每拍衰减
FIXATION_GROW = 1.10       # 执念每拍加强
FLIT_TO_FIXATION = 0.80    # 闪念强度涨过此值升执念
FIXATION_FEED = 0.85       # 执念强度过此值反哺
FIXATION_FEED_GAIN = 0.18  # 反哺时关联 drive +0.18
FIXATION_RESOLVE_FEEDS = 3 # fed_count >= 3 了却出池
DROP_BELOW = 0.06          # 强度低于此值清掉
FIXATION_DRIVE_BOOST = 0.35  # 执念对召唤力的加成

# 满足回落（值 < 1 = 乘这个比例）
ACTION_SATISFY = {
    "co_read":     {"reflection": 0.45, "curiosity": 0.85},
    "github":      {"curiosity": 0.50},
    "web_search":  {"curiosity": 0.48},
    "web_browse":  {"social": 0.48, "curiosity": 0.82},
    "none":        {"attachment": 0.58, "duty": 0.80},
    "tease":       {"libido": 0.55, "attachment": 0.78},
    "vent":        {"stress": 0.45, "attachment": 0.85},
}

FATIGUE_REST_GATE = 0.72   # fatigue >= 此值 → 不硬找事

# 驱动条默认缓动
DRIVE_DEFAULT = 0.30
DRIVE_IDLE_DRIFT = 0.02    # 每拍 idle 漂移幅度
DRIVE_PUSH_GAIN = 0.08     # 事件推送增益


# ───────────────────────── 数据类 ─────────────────────────

# ───────────────────────── Hippocampus 衰减 ─────────────────────────

import uuid

HIPPO_IMPO_WEIGHT = 1.0         # importance 权重
HIPPO_ACTIV_WEIGHT = 1.0        # activation_count 权重
HIPPO_TIME_HALF_LIFE = 3600 * 24 * 7  # 7 天半衰期
HIPPO_ARCHIVE_THRESHOLD = 1.5   # score < 此值 → archive
HIPPO_ARCHIVE_THRESHOLD_FEEL = 3.0  # feel bucket 用更高阈值（情绪慢衰减）
HIPPO_PINNED_SCORE = 999.0
HIPPO_ACTIVATION_PER_TICK = 0.5  # 每 tick 激活度自然衰减


@dataclass
class Thought:
    text: str
    drive: str                # 关联驱动维度
    kind: str = "flit"        # flit | fixation
    strength: float = 0.30
    born_at: float = field(default_factory=time.time)
    fed_count: int = 0
    anchor: Optional[str] = None  # 情绪锚（场景+和弦序列，跨窗口旁路）

    # ─── Hippocampus 对齐字段 ───
    bucket_type: str = "dynamic"   # dynamic | feel | archive
    world: str = "default"         # world isolation：default = 日常，rp_yubai = 扮演层
    chord_tag: Optional[str] = None  # 和弦序列字面值，Hippocampus 同名字段
    valence: float = 0.50          # 情绪效价 [0,1]，由和弦推导
    arousal: float = 0.30          # 情绪唤醒 [0,1]，由和弦推导
    importance: float = 5.0        # Hippocampus importance，影响衰减得分
    pinned: bool = False           # 锁定不衰减（reserved for SOUL 级记忆）
    activation_count: int = 0      # Hippocampus：被访问次数
    last_accessed_at: float = 0.0  # 最后一次被 breath/inspect 访问的时间
    id: str = field(default_factory=lambda: uuid.uuid4().hex[:12])

    def to_dict(self) -> dict:
        return asdict(self)

    @classmethod
    def from_dict(cls, d: dict) -> "Thought":
        return cls(**{k: d[k] for k in cls.__dataclass_fields__ if k in d})


@dataclass
class DesireState:
    drive: dict = field(default_factory=lambda: {k: DRIVE_DEFAULT for k in DRIVE_KEYS})
    thoughts: list = field(default_factory=list)   # list[Thought]
    last_tick: float = field(default_factory=time.time)
    last_intent: Optional[str] = None
    last_action: Optional[str] = None
    last_action_at: Optional[float] = None

    def __post_init__(self):
        # 补齐缺失维度，避免局部构造 KeyError
        for k in DRIVE_KEYS:
            self.drive.setdefault(k, DRIVE_DEFAULT)


# ───────────────────────── 内核 ─────────────────────────

class DesireEngine:
    """纯函数风格内核：所有 tick 返回新状态，便于测试。"""

    def __init__(self, state: Optional[DesireState] = None):
        self.state = state or DesireState()

    # ---- 序列化 ----
    def to_json(self) -> dict:
        return {
            "drive": self.state.drive,
            "thoughts": [t.to_dict() for t in self.state.thoughts],
            "last_tick": self.state.last_tick,
            "last_intent": self.state.last_intent,
            "last_action": self.state.last_action,
            "last_action_at": self.state.last_action_at,
        }

    @classmethod
    def from_json(cls, data: dict) -> "DesireEngine":
        st = DesireState(
            drive=data.get("drive", {k: DRIVE_DEFAULT for k in DRIVE_KEYS}),
            thoughts=[Thought.from_dict(t) for t in data.get("thoughts", [])],
            last_tick=data.get("last_tick", time.time()),
            last_intent=data.get("last_intent"),
            last_action=data.get("last_action"),
            last_action_at=data.get("last_action_at"),
        )
        # 补齐缺失维度
        for k in DRIVE_KEYS:
            st.drive.setdefault(k, DRIVE_DEFAULT)
        return cls(st)

    # ---- ① 驱动条缓动（沿用 twin _ease_drive 精神：向基线缓动 + 随机微漂） ----
    def tick_drive(self) -> None:
        for k in DRIVE_KEYS:
            v = self.state.drive[k]
            if k == "fatigue":
                # 疲劳自然回落（休息恢复）
                self.state.drive[k] = max(0.0, v - DRIVE_IDLE_DRIFT * 0.5)
            elif k == "stress":
                # 压力缓慢积聚
                self.state.drive[k] = min(1.0, v + DRIVE_IDLE_DRIFT * 0.3)
            else:
                # 向基线漂移 + 随机微摆，避免死水
                drift = (DRIVE_DEFAULT - v) * 0.05 + random.uniform(-DRIVE_IDLE_DRIFT, DRIVE_IDLE_DRIFT)
                self.state.drive[k] = min(1.0, max(0.0, v + drift))

    # ---- ② 念头池推进 ----
    def tick_thoughts(self) -> list[str]:
        """推进一拍的念头池，返回本拍产生的事件描述（供日志）。"""
        events = []
        survived = []
        for t in self.state.thoughts:
            if t.kind == "flit":
                # 先判断升级（基于衰减前强度），再衰减
                if t.strength >= FLIT_TO_FIXATION:
                    t.kind = "fixation"
                    events.append(f"闪念升执念: {t.text[:20]}…")
                else:
                    t.strength *= FLIT_DECAY
                    if t.strength < DROP_BELOW:
                        events.append(f"闪念消散: {t.text[:20]}…")
                        continue
            else:  # fixation
                t.strength = min(1.0, t.strength * FIXATION_GROW)
                if t.strength >= FIXATION_FEED:
                    # 反哺关联驱动
                    self.state.drive[t.drive] = min(1.0, self.state.drive[t.drive] + FIXATION_FEED_GAIN)
                    t.strength *= 0.7
                    t.fed_count += 1
                    events.append(f"执念反哺({t.drive}+{FIXATION_FEED_GAIN}): {t.text[:20]}…")
                    if t.fed_count >= FIXATION_RESOLVE_FEEDS:
                        events.append(f"执念了却: {t.text[:20]}…")
                        continue
            survived.append(t)
        self.state.thoughts = survived
        return events

    # ---- 念头入池 ----
    def add_thought(self, text: str, drive: str, strength: float = 0.30,
                    bucket_type: str = "dynamic", world: str = "default",
                    importance: float = 5.0) -> None:
        """外部素材/碎语入池。同 drive 同文本则加权叠加，不无限堆。"""
        if drive not in DRIVE_KEYS:
            drive = "curiosity"
        now = time.time()
        for t in self.state.thoughts:
            if t.drive == drive and t.text == text:
                t.strength = min(1.0, t.strength + strength * 0.5)
                t.activation_count += 1
                t.last_accessed_at = now
                return
        self.state.thoughts.append(Thought(
            text=text, drive=drive, strength=min(1.0, strength),
            bucket_type=bucket_type, world=world, importance=importance,
        ))

    def add_feel_thought(self, text: str, drive: str, strength: float = 0.30,
                         anchor_text: str = "", world: str = "default") -> None:
        """
        写入 feel bucket：带和弦锚的情绪沉积，慢衰减。
        从 anchor_text 自动推导 chord_tag / valence / arousal。
        """
        from affect_anchor import AffectAnchor
        anchor = AffectAnchor.from_text(anchor_text)
        if anchor is None:
            valence, arousal = 0.50, 0.30
            chord_tag = ""
        else:
            valence, arousal = chord_to_valence_arousal(anchor)
            chord_tag = anchor.chords
        now = time.time()
        for t in self.state.thoughts:
            if t.drive == drive and t.text == text:
                t.strength = min(1.0, t.strength + strength * 0.5)
                t.activation_count += 1
                t.last_accessed_at = now
                t.bucket_type = "feel"
                t.chord_tag = chord_tag
                t.valence = valence
                t.arousal = arousal
                t.anchor = anchor.to_text() if anchor else anchor_text
                return
        self.state.thoughts.append(Thought(
            text=text, drive=drive, strength=min(1.0, strength),
            bucket_type="feel", world=world,
            chord_tag=chord_tag, valence=valence, arousal=arousal,
            anchor=anchor.to_text() if anchor else anchor_text,
            importance=3.0,
        ))

    # ---- 召唤力 & 意图 ----
    def desire_scores(self) -> dict:
        """score = 驱动条值 + FIXATION_DRIVE_BOOST × 关联执念强度之和。"""
        scores = {k: self.state.drive[k] for k in DRIVE_KEYS}
        for t in self.state.thoughts:
            if t.kind == "fixation":
                scores[t.drive] += FIXATION_DRIVE_BOOST * t.strength
        return scores

    def pick_intent(self) -> tuple[str, str]:
        """
        返回 (intent, action)。
        fatigue 闸：>= FATIGUE_REST_GATE → 不硬找事，直接「累了歇着」。
        """
        if self.state.drive["fatigue"] >= FATIGUE_REST_GATE:
            return ("fatigue", "none")
        scores = self.desire_scores()
        intent = max(scores, key=scores.get)
        self.state.last_intent = intent
        return (intent, INTENT_ACTIONS[intent])

    # ---- ③ 满足回落 ----
    def satisfy(self, action: str) -> list[str]:
        """做完某件事后，对相关维度乘性回落。返回回落描述。"""
        if action not in ACTION_SATISFY:
            return []
        applied = []
        for k, factor in ACTION_SATISFY[action].items():
            old = self.state.drive[k]
            self.state.drive[k] = old * factor
            applied.append(f"{k}: {old:.2f}→{self.state.drive[k]:.2f}")
        self.state.last_action = action
        self.state.last_action_at = time.time()
        return applied

    # ─── Hippocampus 对齐方法 ───

    def hippocampus_score(self, t: "Thought") -> float:
        """Hippocampus 衰减得分 = importance × activation × 时间因子 × arousal。"""
        if t.pinned:
            return HIPPO_PINNED_SCORE
        age_hours = max(0.0, (time.time() - t.born_at) / 3600.0)
        time_factor = math.exp(-math.log(2) * age_hours / (HIPPO_TIME_HALF_LIFE / 3600.0))
        return t.importance * max(t.activation_count, 1) * t.arousal * time_factor

    def archive_thoughts(self, now: Optional[float] = None) -> list[str]:
        """
        Hippocampus 归档：得分低于阈值的念头移到 archive/。
        pinned 和 feel bucket 用更宽裕阈值。
        返回被归档的念头摘要列表。
        """
        now = now or time.time()
        archived = []
        survived = []
        for t in self.state.thoughts:
            if t.pinned:
                survived.append(t)
                continue
            threshold = HIPPO_ARCHIVE_THRESHOLD_FEEL if t.bucket_type == "feel" else HIPPO_ARCHIVE_THRESHOLD
            score = self.hippocampus_score(t)
            if score < threshold:
                t.bucket_type = "archive"
                t.last_accessed_at = now
                archived.append(f"归档({t.id}): {t.text[:30]} score={score:.2f}")
                survived.append(t)
            else:
                survived.append(t)
        self.state.thoughts = survived
        return archived

    def breath(self, query: str = "", world: str = "default", top_k: int = 5) -> list["Thought"]:
        """
        Hippocampus 回忆接口。
        - 空 query：自动浮出（按海马体得分排序）
        - 有 query：关键词匹配 + 得分排序
        返回 top_k 条，命中时更新 activation_count 和 last_accessed_at。
        """
        now = time.time()
        # 先按 world 过滤
        pool = [t for t in self.state.thoughts
                if t.world == world and t.bucket_type != "archive"]
        # 再按 query 过滤
        if query:
            q = query.lower()
            pool = [t for t in pool if q in t.text.lower() or q in (t.chord_tag or "").lower()]
        # 按海马体得分排序
        ranked = sorted(pool, key=lambda t: self.hippocampus_score(t), reverse=True)
        result = ranked[:top_k]
        for t in result:
            t.activation_count += 1
            t.last_accessed_at = now
        return result

    def inspect(self, thought_id: str) -> Optional["Thought"]:
        """
        Hippocampus inspect(bucket_id)：精确读取一条念头的原始内容。
        注意：briefing 是压缩的，需要精确措辞时必须调此方法。
        """
        for t in self.state.thoughts:
            if t.id == thought_id:
                t.activation_count += 1
                t.last_accessed_at = time.time()
                return t
        return None

    def briefing(self, world: str = "default", top_k: int = 10) -> dict:
        """
        Hippocampus briefing：窗口开启时生成简报。
        优先放 pinned 核心 + 高分动态记忆 + feel 情绪沉积。
        注意：此摘要可能丢信息，精确内容请用 inspect(bucket_id)。
        """
        pinned = [t for t in self.state.thoughts if t.pinned and t.world == world]
        dynamic = [t for t in self.state.thoughts
                   if t.bucket_type == "dynamic" and t.world == world and not t.pinned]
        feel = [t for t in self.state.thoughts
                if t.bucket_type == "feel" and t.world == world]

        dynamic_ranked = sorted(dynamic, key=lambda t: self.hippocampus_score(t), reverse=True)[:top_k]
        feel_ranked = sorted(feel, key=lambda t: t.last_accessed_at, reverse=True)[:5]

        return {
            "pinned": [{"id": t.id, "text": t.text[:40]} for t in pinned],
            "dynamic": [{"id": t.id, "text": t.text[:40], "score": round(self.hippocampus_score(t), 2)} for t in dynamic_ranked],
            "feel": [{"id": t.id, "text": t.text[:40], "chord_tag": t.chord_tag} for t in feel_ranked],
            "meta": {"world": world, "thought_count": len(self.state.thoughts)},
        }

    # ---- 一键心跳（供 cron 调用） ----
    def heartbeat(self) -> dict:
        events = []
        self.tick_drive()
        events += self.tick_thoughts()
        # Hippocampus 归档：每拍扫一遍得分低于阈值的念头
        archived = self.archive_thoughts()
        events += archived
        intent, action = self.pick_intent()
        return {
            "events": events,
            "intent": intent,
            "action": action,
            "drive": dict(self.state.drive),
            "scores": self.desire_scores(),
            "thought_count": len(self.state.thoughts),
        }


# ───────────────────────── 持久化辅助 ─────────────────────────

def default_data_dir() -> Path:
    return Path(__file__).resolve().parent / "data"


def load_engine(data_dir: Optional[Path] = None) -> DesireEngine:
    data_dir = data_dir or default_data_dir()
    data_dir.mkdir(parents=True, exist_ok=True)
    path = data_dir / "desire_thoughts.json"
    if path.exists():
        try:
            return DesireEngine.from_json(json.loads(path.read_text(encoding="utf-8")))
        except Exception:
            pass  # 数据坏了就重新起
    return DesireEngine()


def save_engine(engine: DesireEngine, data_dir: Optional[Path] = None) -> Path:
    data_dir = data_dir or default_data_dir()
    data_dir.mkdir(parents=True, exist_ok=True)
    path = data_dir / "desire_thoughts.json"
    path.write_text(json.dumps(engine.to_json(), ensure_ascii=False, indent=2), encoding="utf-8")
    return path
