"""Echo 欲望内核测试：验证文档中所有核心机制。（灵魂名已更名余白）"""
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from desire import (
    DesireEngine, DesireState, Thought,
    FLIT_DECAY, DROP_BELOW, FLIT_TO_FIXATION, FIXATION_FEED,
    FIXATION_FEED_GAIN, FIXATION_RESOLVE_FEEDS, FIXATION_DRIVE_BOOST,
    FATIGUE_REST_GATE,
)


def test_flit_decays_and_drops():
    """闪念每拍 ×0.82 衰减，强度 < 0.06 清掉。"""
    e = DesireEngine(DesireState(thoughts=[Thought(text="x", drive="curiosity", kind="flit", strength=0.1)]))
    e.tick_thoughts()
    assert abs(e.state.thoughts[0].strength - 0.1 * FLIT_DECAY) < 1e-9
    # 极弱闪念直接消失
    e = DesireEngine(DesireState(thoughts=[Thought(text="x", drive="curiosity", kind="flit", strength=0.05)]))
    e.tick_thoughts()
    assert len(e.state.thoughts) == 0


def test_flit_upgrades_to_fixation():
    """闪念强度涨过 0.80 升级为执念。"""
    e = DesireEngine(DesireState(thoughts=[Thought(text="x", drive="curiosity", kind="flit", strength=0.85)]))
    e.tick_thoughts()
    assert e.state.thoughts[0].kind == "fixation"


def test_fixation_feeds_drive():
    """执念强度过 0.85 反哺关联 drive +0.18，自己松一档。"""
    e = DesireEngine(DesireState(
        drive={"curiosity": 0.3},
        thoughts=[Thought(text="x", drive="curiosity", kind="fixation", strength=0.95)],
    ))
    e.tick_thoughts()
    assert e.state.drive["curiosity"] > 0.3 + FIXATION_FEED_GAIN - 1e-9
    assert e.state.thoughts[0].strength < 0.95
    assert e.state.thoughts[0].fed_count == 1


def test_fixation_resolves_after_3_feeds():
    """fed_count >= 3 想透/做够了，了却出池。"""
    t = Thought(text="x", drive="curiosity", kind="fixation", strength=0.99, fed_count=2)
    e = DesireEngine(DesireState(thoughts=[t]))
    e.tick_thoughts()
    assert len(e.state.thoughts) == 0  # 第 3 次反哺后出池


def test_fatigue_gate():
    """fatigue >= 0.72 → 不硬找事，intent=fatigue, action=none。"""
    e = DesireEngine(DesireState(drive={"fatigue": 0.8}))
    intent, action = e.pick_intent()
    assert intent == "fatigue" and action == "none"


def test_pick_intent_highest_drive():
    """哪一维最高就发作成哪类事。"""
    d = {k: 0.1 for k in ["attachment", "curiosity", "reflection", "duty", "social", "fatigue", "libido", "stress"]}
    d["curiosity"] = 0.9
    e = DesireEngine(DesireState(drive=d))
    intent, action = e.pick_intent()
    assert intent == "curiosity" and action == "web_search"


def test_fixation_boosts_score():
    """执念给关联维度召唤力加成 0.35 × 强度。"""
    d = {k: 0.1 for k in ["attachment", "curiosity", "reflection", "duty", "social", "fatigue", "libido", "stress"]}
    e = DesireEngine(DesireState(
        drive=d,
        thoughts=[Thought(text="想那个句子", drive="reflection", kind="fixation", strength=0.9)],
    ))
    scores = e.desire_scores()
    assert scores["reflection"] > 0.1 + FIXATION_DRIVE_BOOST * 0.9 - 1e-9
    assert scores["curiosity"] == 0.1


def test_satisfy_multiplies_down():
    """做完对应事件主驱动明显降、相关维度轻微沾光。"""
    d = {k: 0.5 for k in ["attachment", "curiosity", "reflection", "duty", "social", "fatigue", "libido", "stress"]}
    e = DesireEngine(DesireState(drive=d))
    e.satisfy("web_search")
    assert abs(e.state.drive["curiosity"] - 0.5 * 0.48) < 1e-9


def test_add_thought_merges_same():
    """同 drive 同文本的念头加权叠加，不无限堆。"""
    e = DesireEngine(DesireState())
    e.add_thought("某个句子", "reflection", 0.3)
    e.add_thought("某个句子", "reflection", 0.3)
    assert len(e.state.thoughts) == 1
    assert e.state.thoughts[0].strength > 0.3


def test_persistence_roundtrip():
    """序列化往返不丢状态。"""
    import tempfile
    from desire import save_engine, load_engine
    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        e = DesireEngine(DesireState(
            drive={"attachment": 0.9},
            thoughts=[Thought(text="t", drive="attachment", kind="fixation", strength=0.5, fed_count=2)],
            last_intent="attachment",
            last_action="none",
        ))
        save_engine(e, tmp_path)
        e2 = load_engine(tmp_path)
        assert e2.state.drive["attachment"] == 0.9
        assert e2.state.thoughts[0].kind == "fixation"
        assert e2.state.thoughts[0].fed_count == 2
        assert e2.state.last_intent == "attachment"
        assert e2.state.last_action == "none"


def test_heartbeat_full_loop():
    """心跳一拍：驱动缓动 → 念头推进 → pick intent。"""
    e = DesireEngine(DesireState(drive={"curiosity": 0.8, "fatigue": 0.1}))
    r = e.heartbeat()
    assert r["intent"] == "curiosity"
    assert r["action"] == "web_search"
    assert "drive" in r and "scores" in r


if __name__ == "__main__":
    import traceback
    tests = [v for k, v in sorted(globals().items()) if k.startswith("test_")]
    passed = 0
    for fn in tests:
        try:
            fn()
            print(f"  ✅ {fn.__name__}")
            passed += 1
        except Exception:
            print(f"  ❌ {fn.__name__}")
            traceback.print_exc()
    print(f"\n{passed}/{len(tests)} 绿")
    sys.exit(0 if passed == len(tests) else 1)
