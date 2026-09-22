"""Hippocampus 对齐测试：衰减、归档、breath、inspect、briefing。"""
import sys
import time
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from desire import DesireEngine, DesireState, Thought
from affect_anchor import chord_to_valence_arousal, AffectAnchor


def test_chord_to_valence_minor_lower():
    """小调和弦降低 valence。"""
    a = AffectAnchor(scene="雨夜", chords="Cm → Am → F → G")
    v, a2 = chord_to_valence_arousal(a)
    assert v < 0.55, f"小调应降低 valence, got {v}"


def test_chord_to_valence_major_raise():
    """大调和弦 + maj 标记提高 valence。"""
    a = AffectAnchor(scene="晴天", chords="Dmaj9 → G/A → Bm11 → E13sus4")
    v, _ = chord_to_valence_arousal(a)
    assert v > 0.40, f"大调序列 valence 不应太低, got {v}"


def test_chord_to_valence_dim_arousal():
    """减和弦提高 arousal。"""
    a = AffectAnchor(scene="紧张", chords="Bdim → C → G")
    _, ar = chord_to_valence_arousal(a)
    assert ar > 0.30, f"减和弦应提高 arousal, got {ar}"


def test_hippocampus_score_pinned_is_immortal():
    """pinned 念头得分应为 999。"""
    t = Thought(text="铁律", drive="duty", pinned=True, born_at=time.time())
    e = DesireEngine(DesireState(thoughts=[t]))
    assert e.hippocampus_score(t) == 999.0


def test_archive_thoughts_moves_low_score():
    """低分念头被归档到 archive bucket。"""
    # 制造一个很老、低 important、0 激活的念头
    t = Thought(
        text="很久以前的闪念", drive="curiosity",
        born_at=time.time() - 3600 * 24 * 14,  # 14 天前
        importance=1.0, arousal=0.10,
    )
    e = DesireEngine(DesireState(thoughts=[t]))
    archived = e.archive_thoughts()
    assert len(archived) >= 1
    assert t.bucket_type == "archive"


def test_archive_does_not_touch_pinned():
    """pinned 念头不被归档。"""
    t = Thought(
        text="核心记忆", drive="duty", pinned=True,
        born_at=time.time() - 3600 * 24 * 14,
        importance=1.0,
    )
    e = DesireEngine(DesireState(thoughts=[t]))
    archived = e.archive_thoughts()
    assert len(archived) == 0
    assert t.bucket_type == "dynamic"


def test_breath_returns_higher_score_first():
    """breath() 按海马体得分降序返回。"""
    t1 = Thought(text="重要事", drive="duty", importance=10.0,
                 born_at=time.time(), activation_count=5)
    t2 = Thought(text="小事", drive="curiosity", importance=1.0,
                 born_at=time.time(), activation_count=0)
    e = DesireEngine(DesireState(thoughts=[t1, t2]))
    result = e.breath()
    assert result[0].text == "重要事", f"应为重要事, got {result[0].text}"


def test_breath_filters_by_world():
    """breath() 按 world 隔离过滤。"""
    t_default = Thought(text="日常事", drive="duty", world="default",
                        importance=5.0, born_at=time.time())
    t_rp = Thought(text="扮演事", drive="attachment", world="rp_yubai",
                   importance=5.0, born_at=time.time())
    e = DesireEngine(DesireState(thoughts=[t_default, t_rp]))
    result = e.breath(world="default")
    texts = [r.text for r in result]
    assert "日常事" in texts
    assert "扮演事" not in texts


def test_breath_increases_activation():
    """breath() 命中后 activation_count +1。"""
    t = Thought(text="锚点", drive="reflection", importance=5.0,
                born_at=time.time())
    e = DesireEngine(DesireState(thoughts=[t]))
    before = t.activation_count
    e.breath()
    assert t.activation_count == before + 1


def test_inspect_returns_full_text():
    """inspect(bucket_id) 返回念头原文，不压缩。"""
    t = Thought(text="完整的关键细节不能丢", drive="duty", importance=5.0,
                born_at=time.time())
    e = DesireEngine(DesireState(thoughts=[t]))
    found = e.inspect(t.id)
    assert found is not None
    assert found.text == "完整的关键细节不能丢"
    assert found.activation_count == 1


def test_inspect_missing_returns_none():
    """inspect 不存在的 id 返回 None。"""
    e = DesireEngine(DesireState(thoughts=[]))
    assert e.inspect("fakeid123") is None


def test_briefing_separates_buckets():
    """briefing() 把 pinned/dynamic/feel 分开输出。"""
    pinned = Thought(text="核心铁律", drive="duty", pinned=True,
                     born_at=time.time(), importance=10.0)
    dyn = Thought(text="日常记忆", drive="curiosity", bucket_type="dynamic",
                  born_at=time.time(), importance=5.0)
    feel = Thought(text="情绪沉积", drive="attachment", bucket_type="feel",
                   world="default", chord_tag="Cm→Am→F", born_at=time.time())
    e = DesireEngine(DesireState(thoughts=[pinned, dyn, feel]))
    brief = e.briefing()
    assert len(brief["pinned"]) == 1
    assert len(brief["dynamic"]) >= 1
    assert len(brief["feel"]) >= 1
    assert brief["meta"]["thought_count"] == 3


def test_feel_thought_auto_valence():
    """add_feel_thought 自动推导 chord_tag/valence/arousal。"""
    e = DesireEngine(DesireState())
    anchor_txt = "> 深夜便利店 雨还在下\n> Cm → Am → F → G · 60bpm · mp"
    e.add_feel_thought("雨夜的情绪", "attachment", 0.5, anchor_txt)
    t = e.state.thoughts[0]
    assert t.bucket_type == "feel"
    assert "Cm" in t.chord_tag
    assert t.valence < 0.60
    assert t.anchor is not None


def test_feel_thought_not_archived_easily():
    """feel bucket 使用更高归档阈值，近期情绪沉积不易被删。"""
    t = Thought(
        text="珍贵情绪", drive="attachment",
        bucket_type="feel",
        born_at=time.time() - 3600 * 3,  # 仅3小时前
        importance=7.0, arousal=0.50,
    )
    e = DesireEngine(DesireState(thoughts=[t]))
    archived = e.archive_thoughts()
    # feel 阈值 3.0，新沉积 + 中等 importance 应保留
    assert t.bucket_type != "archive", "feel bucket 近期沉积不应被归档"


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
