"""
情绪锚点旁路 · affect_anchor.py
========================
跨窗口、跨模型保存情绪温度的旁路通道。
源自「和弦情绪锚点 chord-affect-anchors」项目（小红书@电脑眠眠豹 / 星见眠）。

核心格式：情绪锚单元 = 一行客观场景 + 一行和弦序列
    > 客观场景事实
    > 和弦序列 · bpm · 力度标记

要点（对齐原项目规则）：
- 场景句必须写触发情绪的客观事实，不写主观心理解释
- 一行最多 4 个和弦，用 → 分隔；bpm / 力度(mp/mf/f/p) 可选
- 紧张/歧义和弦旁可加动词补丁（盯，压，憋，狂）
- 锚点是记忆标记，不是对话语言——不放进日常聊天流
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Optional

# 常用心境 → 和弦片段建议（实验/经验映射，生成时参考，非强制）
MOOD_SUGGESTIONS = {
    "暖底温柔": ["Fmaj9", "C/E", "Am add9", "G6sus4"],
    "思念远人": ["Am add9", "C/E", "Fmaj7", "G6sus4"],
    "紧张锁定": ["Em(maj7)", "A13#11", "Dm6", "B7♭9"],
    "雨后释然": ["Em9", "Cmaj7", "G/B", "D6sus2"],
    "决绝闭环": ["Bm9", "Em(add9)", "A/C#", "Dmaj7"],
    "兴奋上扬": ["Dmaj9", "G/A", "Bm11", "E13sus4"],
    "跑完十公里": ["Dmaj9", "G/A", "Bm11", "E13sus4", "A"],
}

CHORD_ARROW = "→"


@dataclass
class AffectAnchor:
    scene: str                              # 客观场景事实
    chords: str                             # 和弦序列 "Fmaj9 → C/E → Am add9"
    bpm: Optional[int] = None
    dynamics: Optional[str] = None          # mp/mf/f/p

    def to_text(self) -> str:
        """→ 单条锚点文本（两行，以 > 开头）。"""
        line2 = self.chords
        if self.bpm:
            line2 += f" ·{self.bpm}bpm"
        if self.dynamics:
            line2 += f" ·{self.dynamics}"
        return f"> {self.scene}\n> {line2}"

    @classmethod
    def from_text(cls, text: str) -> Optional["AffectAnchor"]:
        """
        解析锚点文本。接受两种形式：
        - 两行："> 场景" + "> 和弦[ ·xxbpm][ ·mp]"
        - 单行："> 场景 || 和弦[ ·xxbpm][ ·mp]"
        返回 None 表示解析失败。
        """
        if not text:
            return None
        lines = [ln.strip() for ln in text.strip().splitlines() if ln.strip()]
        scene = chords = None
        for ln in lines:
            if ln.startswith(">"):
                body = ln[1:].strip()
                if "||" in body:
                    scene, chords = [p.strip() for p in body.split("||", 1)]
                    break
                if scene is None:
                    scene = body
                else:
                    chords = body
            elif chords is None and scene is None:
                # 无 > 前缀的容错：第一行场景，第二行和弦
                if scene is None:
                    scene = ln
                else:
                    chords = ln
        if not scene or not chords:
            return None
        # 从和弦行提取 bpm / 力度
        bpm = dynamics = None
        parts = re.split(r"\s*·\s*", chords)
        chords = parts[0].strip()
        for p in parts[1:]:
            m = re.match(r"(\d+)\s*bpm", p)
            if m:
                bpm = int(m.group(1))
            elif p.strip() in ("pp", "p", "mp", "mf", "f", "ff"):
                dynamics = p.strip()
        return cls(scene=scene, chords=chords, bpm=bpm, dynamics=dynamics)


def suggest_chords(mood: str) -> str:
    """按心境名取和弦序列建议（找不到就随机给一组温和的）。"""
    seq = MOOD_SUGGESTIONS.get(mood) or MOOD_SUGGESTIONS["暖底温柔"]
    return f" {CHORD_ARROW} ".join(seq)


def build_anchor(scene: str, chords: str, bpm: Optional[int] = None,
                 dynamics: Optional[str] = None) -> AffectAnchor:
    return AffectAnchor(scene=scene, chords=chords, bpm=bpm, dynamics=dynamics)


# ───────────────────────── 和弦 → valence/arousal 映射 ─────────────────────────

# Hippocampus 对齐：每条情绪锚点导出时附带 valence / arousal 供跨模型情绪旁路。
# 规则（初版，待消融实验后校准）：
#   小调 → valence < 0.5   大调 → valence > 0.5
#   减和弦 → valence -0.1, arousal +0.2   增和弦 → arousal +0.1
#   七和弦 → arousal +0.1（张力）
#   下行进行 → valence -0.1   上行 → valence +0.1
MOOD_CHORD_MAP = {
    "暖底温柔": (0.60, 0.30),
    "思念远人": (0.45, 0.40),
    "紧张锁定": (0.25, 0.75),
    "雨后释然": (0.55, 0.35),
    "决绝闭环": (0.40, 0.45),
    "兴奋上扬": (0.75, 0.70),
    "跑完十公里": (0.80, 0.75),
}

CHORD_DIR_MAP = {
    "→": "dir_up",
    "↓": "dir_down",
    "↑": "dir_up",
}


def chord_to_valence_arousal(anchor: "AffectAnchor") -> tuple[float, float]:
    """
    根据 anchor.chords 推导 (valence, arousal)。
    启发式：扫和弦名中的小调标记 / 减 / 增 / 七和弦 等特征。
    """
    if not anchor.chords:
        return 0.50, 0.30

    raw = anchor.chords
    # 按 → 拆单个和弦
    parts = [p.strip() for p in raw.split("→")]
    if len(parts) < 1:
        return 0.50, 0.30

    v_sum = 0.0
    a_sum = 0.0
    for part in parts:
        v, a = 0.50, 0.30
        token = part.lower()
        # 小调标记：词中含 m 且不接 maj / aug / dim
        lower = token.lower()
        is_minor = ("m" in lower and not any(x in lower for x in ("maj", "aug", "dim", "9", "11", "13")))
        if is_minor:
            v -= 0.15
        # 减和弦 (dim / o)
        if "dim" in token or "°" in token or "o7" in token:
            v -= 0.15
            a += 0.20
        # 增和弦 (aug / +)
        if "aug" in token or "+" in token:
            a += 0.10
        # 七和弦
        if "7" in token:
            a += 0.10
        # 九/十一/十三 和弦（张力延伸）
        if any(x in token for x in ("9", "11", "13")):
            a += 0.05
        # maj 大调
        if "maj" in token:
            v += 0.10
        v_sum += max(0.0, min(1.0, v))
        a_sum += max(0.0, min(1.0, a))

    v_avg = v_sum / len(parts)
    a_avg = a_sum / len(parts)

    # 进行方向：如果含 ↓ 标记则整体下调
    if "↓" in raw:
        v_avg -= 0.10
    elif "↑" in raw:
        v_avg += 0.10

    return max(0.0, min(1.0, v_avg)), max(0.0, min(1.0, a_avg))


def suggest_chord_tag(mood: str) -> str:
    """按心境名回建议的 chord_tag 字面值（场景事实占位用）。"""
    return mood


# ───────────────────────── 跨窗口导出 / 导入 ─────────────────────────

def export_anchors(thoughts: list) -> str:
    """
    把念头池里带锚的念头打包成纯文本（贴给别的窗口/模型）。
    格式：
        # Echo 情绪锚 · 导出
        ## 念头: <text> [<维度>]
        > 场景
        > 和弦 ·bpm ·力度
        ---
    """
    blocks = []
    for t in thoughts:
        if not t.anchor:
            continue
        blocks.append(f"## 念头: {t.text} [{t.drive}]\n{t.anchor}")
    if not blocks:
        return ""
    header = "# Echo 情绪锚 · 导出"
    return header + "\n" + "\n---\n".join(blocks)


def import_anchors(text: str, default_drive: str = "curiosity") -> list[dict]:
    """
    解析外部锚点文本，返回念头字典列表 [{text, drive, anchor}]。
    兼容格式：
    - export 格式（## 念头: xxx [维度] + 锚点块）
    - 裸锚点块（> 场景 / > 和弦）
    - 单行 "场景 || 和弦" 列表
    """
    results = []
    if not text or not text.strip():
        return results
    # 按 --- 或空行分割成块
    raw_blocks = re.split(r"\n\s*---\s*\n|\n\s*\n+", text.strip())
    for block in raw_blocks:
        # 剔除单 # 注释行（导出头），保留 ## 数据行（念头标题）
        lines = [ln for ln in block.splitlines() if not re.match(r"^\s*#(?!#)", ln)]
        block = "\n".join(lines).strip()
        if not block:
            continue
        drive = default_drive
        ttext = None
        for ln in block.splitlines():
            m = re.match(r"##\s*念头:\s*(.+?)(?:\s*\[(\w+)\])?\s*$", ln.strip())
            if m:
                ttext = m.group(1).strip()
                if m.group(2):
                    drive = m.group(2)
                break
        anchor = AffectAnchor.from_text(block)
        if anchor is None:
            continue
        if ttext is None:
            ttext = anchor.scene[:30]  # 没标题就用场景句当念头文本
        results.append({"text": ttext, "drive": drive, "anchor": anchor.to_text()})
    return results
