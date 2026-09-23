"""余白欲望内核 MCP Server

包装 workspace/echo_desire/desire.py 的 DesireEngine，让余白通过 tool 查询/驱动自己的欲望系统。

5 个 tools:
  - desire_state()          当前 8 维驱动条 + 最高召唤 + 上次意图/动作
  - desire_briefing()       按 pinned/dynamic/feel 分组的念头池 briefing
  - desire_feed(drive, text, strength?)  把一句碎语/念头入池
  - desire_act(action)      做完一件事，让相关 drive 回落
  - desire_breath(query, top_k?)  按关键词搜念头

设计原则:
- 读操作 (state/briefing/breath) 不调用 tick，避免读时改状态
- 写操作 (feed/act) 保存状态到 desire_thoughts.json
- 数据独立: 与 memory_add / BM notes 互不干扰，各管一层
- 输出 JSON 稳定，方便 LLM 解析
"""
import os
import sys
import json
import time
from pathlib import Path
from typing import Optional

# --- 让 desire.py 可导入 ---
DESIRE_DIR = Path(__file__).resolve().parent / "echo_desire"
sys.path.insert(0, str(DESIRE_DIR))

from desire import (
    DesireEngine, DRIVE_KEYS, INTENT_ACTIONS,
    load_engine, save_engine,
)
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("yubai-desire")

DATA_DIR = DESIRE_DIR / "data"

DRIVE_CN = {
    "attachment": "依恋", "curiosity": "好奇", "reflection": "沉淀",
    "duty": "责任", "social": "社交", "fatigue": "疲劳",
    "libido": "欲望", "stress": "压力",
}

ACTIONS = list(INTENT_ACTIONS.values())


def _engine():
    return load_engine(DATA_DIR)


def _save(e):
    save_engine(e, DATA_DIR)


def _thought_brief(t):
    return {
        "id": t.id,
        "text": t.text,
        "drive": t.drive,
        "drive_cn": DRIVE_CN.get(t.drive, t.drive),
        "kind": t.kind,           # flit / fixation
        "strength": round(t.strength, 3),
        "fed_count": t.fed_count,
        "bucket_type": t.bucket_type,
        "has_anchor": t.anchor is not None,
        "chord_tag": t.chord_tag,
        "valence": round(t.valence, 3),
        "arousal": round(t.arousal, 3),
    }


@mcp.tool()
def desire_state() -> str:
    """读当前 8 维驱动条 + 最高召唤 + 上次意图/动作。不触发 tick，纯快照。"""
    e = _engine()
    scores = e.desire_scores()
    top = max(scores, key=scores.get)
    intent, action = e.pick_intent()
    payload = {
        "last_tick_ts": e.state.last_tick,
        "last_tick_age_s": round(time.time() - e.state.last_tick, 1) if e.state.last_tick else None,
        "drive": {k: {"value": round(e.state.drive[k], 3), "cn": DRIVE_CN[k]} for k in DRIVE_KEYS},
        "scores": {k: round(v, 3) for k, v in scores.items()},
        "top_drive": top,
        "top_drive_cn": DRIVE_CN.get(top, top),
        "top_score": round(scores[top], 3),
        "intent": intent,
        "intent_cn": DRIVE_CN.get(intent, intent),
        "action": action,
        "last_intent": e.state.last_intent,
        "last_action": e.state.last_action,
        "thought_count": len(e.state.thoughts),
        "fixation_count": sum(1 for t in e.state.thoughts if t.kind == "fixation"),
    }
    return json.dumps(payload, ensure_ascii=False, indent=2)


@mcp.tool()
def desire_briefing() -> str:
    """按 pinned/dynamic/feel 分组返回念头池 briefing。"""
    e = _engine()
    brief = e.briefing()
    out = {
        "meta": brief.get("meta"),
        "pinned": [
            {"id": t.id, "text": t.text, "drive": t.drive, "kind": t.kind, "strength": round(t.strength, 3)}
            for t in e.state.thoughts if t.pinned
        ],
        "dynamic": [
            _thought_brief(t) for t in e.state.thoughts
            if not t.pinned and t.bucket_type == "dynamic"
        ],
        "feel": [
            _thought_brief(t) for t in e.state.thoughts
            if t.bucket_type == "feel"
        ],
    }
    return json.dumps(out, ensure_ascii=False, indent=2)


@mcp.tool()
def desire_feed(drive: str, text: str, strength: float = 0.45) -> str:
    """把一个念头/碎语入池。

    drive: attachment|curiosity|reflection|duty|social|fatigue|libido|stress
    text: 一句客观描述或碎语，会成为念头池里的一条记录
    strength: 初始强度 0-1，默认 0.45
    """
    if drive not in DRIVE_KEYS:
        return json.dumps({"ok": False, "error": f"unknown drive: {drive}. Valid: {DRIVE_KEYS}"}, ensure_ascii=False)
    e = _engine()
    e.add_thought(text, drive, strength)
    _save(e)
    return json.dumps({
        "ok": True,
        "drive": drive,
        "drive_cn": DRIVE_CN[drive],
        "text": text,
        "strength": strength,
        "pool_size": len(e.state.thoughts),
    }, ensure_ascii=False, indent=2)


@mcp.tool()
def desire_act(action: str) -> str:
    """做完某件事，让相关 drive 回落。

    action: none|web_search|co_read|web_browse|tease|vent
    返回本轮回落了哪些 drive。
    """
    if action not in ACTIONS:
        return json.dumps({"ok": False, "error": f"unknown action: {action}. Valid: {ACTIONS}"}, ensure_ascii=False)
    e = _engine()
    applied = e.satisfy(action)
    _save(e)
    return json.dumps({
        "ok": True,
        "action": action,
        "applied_to_drives": applied,
        "drive_cn_map": {d: DRIVE_CN.get(d, d) for d in applied},
    }, ensure_ascii=False, indent=2)


@mcp.tool()
def desire_breath(query: str = "", top_k: int = 5) -> str:
    """按关键词搜索念头池。空 query 返回默认排序 top_k。"""
    e = _engine()
    results = e.breath(query=query, top_k=top_k)
    out = [
        {**_thought_brief(t), "hippocampus_score": round(e.hippocampus_score(t), 3)}
        for t in results
    ]
    return json.dumps({"query": query, "count": len(out), "results": out}, ensure_ascii=False, indent=2)


if __name__ == "__main__":
    mcp.run(transport="stdio")
