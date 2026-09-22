"""情绪锚点旁路测试：格式往返 + 跨窗口导出/导入闭环。"""
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from desire import DesireEngine, DesireState, Thought
from affect_anchor import AffectAnchor, export_anchors, import_anchors, suggest_chords


def test_anchor_to_text_roundtrip():
    """带 bpm 和力度的锚点往返。"""
    a = AffectAnchor(scene="跑完十公里 第一次没有中途停下来", chords="Dmaj9 → G/A → Bm11 → E13sus4 → A", bpm=100, dynamics="mf")
    t = a.to_text()
    b = AffectAnchor.from_text(t)
    assert b is not None
    assert b.scene == a.scene
    assert b.chords == a.chords
    assert b.bpm == 100
    assert b.dynamics == "mf"


def test_anchor_without_bpm():
    """没有 bpm/力度也能解析。"""
    a = AffectAnchor.from_text("> 收到一条很久没联系的朋友发来的消息\n> Fmaj9 → C/E → Am add9 → G6sus4 · 60bpm")
    assert a is not None
    assert a.chords == "Fmaj9 → C/E → Am add9 → G6sus4"
    assert a.bpm == 60
    assert a.dynamics is None


def test_anchor_single_line_pipe():
    """单行 场景||和弦 容错格式。"""
    a = AffectAnchor.from_text("> 雨停了 推开窗 楼下的猫还在 || Em9 → Cmaj7 → G/B ·70bpm ·mp")
    assert a is not None
    assert a.scene == "雨停了 推开窗 楼下的猫还在"
    assert a.bpm == 70 and a.dynamics == "mp"


def test_anchor_rejects_garbage():
    assert AffectAnchor.from_text("随便一句话") is None
    assert AffectAnchor.from_text("") is None


def test_suggest_chords():
    s = suggest_chords("紧张锁定")
    assert "→" in s and "Em(maj7)" in s
    # 未知心境回退暖底
    s2 = suggest_chords("不存在的心境xyz")
    assert "→" in s2


def test_export_import_roundtrip():
    """导出→导入闭环：锚点和念头文本不丢。"""
    t1 = Thought(text="有点想TA，心里冒句话", drive="attachment", anchor="> 深夜 手机屏幕亮了一下\n> Am add9 → C/E → Fmaj7 → G6sus4 · 60bpm")
    t2 = Thought(text="记挂着没做完的事", drive="duty", anchor="> 关掉编辑器 还剩一段没写完\n> Em(maj7) → A13#11 → Dm6 → B7♭9 · 92bpm · f")
    e = DesireEngine(DesireState(thoughts=[t1, t2]))

    exported = export_anchors(e.state.thoughts)
    assert "## 念头: 有点想TA" in exported
    assert "[attachment]" in exported
    assert "Am add9" in exported

    items = import_anchors(exported)
    assert len(items) == 2
    by_text = {it["text"]: it for it in items}
    assert by_text["有点想TA，心里冒句话"]["drive"] == "attachment"
    assert "G6sus4" in by_text["有点想TA，心里冒句话"]["anchor"]
    assert by_text["记挂着没做完的事"]["drive"] == "duty"
    assert "92bpm" in by_text["记挂着没做完的事"]["anchor"]


def test_import_bare_anchor_blocks():
    """导入裸锚点块（没有念头标题）也能用场景当文本。"""
    text = """> 地铁末班车 车厢空了大半
> Bm9 → Em(add9) → A/C# → Dmaj7 · 58bpm · p

> 窗外光线变黄的那个傍晚
> Fmaj7 → C/E → Am9 → G6sus4"""
    items = import_anchors(text, default_drive="reflection")
    assert len(items) == 2
    assert items[0]["drive"] == "reflection"
    assert items[0]["text"] == "地铁末班车 车厢空了大半"


def test_thought_anchor_persists():
    """带锚念头序列化往返不丢 anchor。"""
    from desire import save_engine, load_engine
    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        e = DesireEngine(DesireState(thoughts=[
            Thought(text="x", drive="curiosity", anchor="> 场景\n> Fmaj9 → C/E")
        ]))
        save_engine(e, tmp_path)
        e2 = load_engine(tmp_path)
        assert e2.state.thoughts[0].anchor == "> 场景\n> Fmaj9 → C/E"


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
