"""
Echo 欲望系统 · CLI
=================
用法：
  python desire_cli.py tick                  # 心跳一拍（cron 用）
  python desire_cli.py feed <维度> <文本>     # 喂一个念头（外部素材/碎语入池）
  python desire_cli.py anchor-feed <维度> <文本> <场景>|<和弦>   # 喂带情绪锚的念头
  python desire_cli.py act <action>          # 做完某件事，satisfy 回落
  python desire_cli.py state                 # 查看当前状态
  python desire_cli.py intent                # 只问当前想做什么
  python desire_cli.py seed                  # 首次播种：注入初始念头
  python desire_cli.py export                # 导出带锚念头（跨窗口情绪旁路）
  python desire_cli.py import <文件>          # 从外部锚点文本导入念头（stdin 用 -）
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from desire import DesireEngine, DRIVE_KEYS, INTENT_ACTIONS, load_engine, save_engine
from affect_anchor import AffectAnchor, export_anchors, import_anchors, chord_to_valence_arousal

DATA_DIR = Path(__file__).resolve().parent / "data"

# 八维中文名
DRIVE_CN = {
    "attachment": "依恋", "curiosity": "好奇", "reflection": "沉淀",
    "duty": "责任", "social": "社交", "fatigue": "疲劳",
    "libido": "欲望", "stress": "压力",
}


def _fmt_drive(e: DesireEngine) -> str:
    lines = []
    for k in DRIVE_KEYS:
        bar = "█" * int(e.state.drive[k] * 10) + "░" * (10 - int(e.state.drive[k] * 10))
        lines.append(f"  {DRIVE_CN[k]:<4} {bar} {e.state.drive[k]:.2f}")
    return "\n".join(lines)


def _fmt_thoughts(e: DesireEngine) -> str:
    if not e.state.thoughts:
        return "  （念头池空）"
    lines = []
    for t in e.state.thoughts:
        mark = "⚡执念" if t.kind == "fixation" else "·闪念"
        lines.append(f"  {mark} [{DRIVE_CN.get(t.drive, t.drive)}] {t.text[:40]} 强度{t.strength:.2f} fed{t.fed_count}")
    return "\n".join(lines)


def cmd_tick() -> int:
    e = load_engine(DATA_DIR)
    r = e.heartbeat()
    save_engine(e, DATA_DIR)
    print("── 心跳一拍 ──")
    for ev in r["events"]:
        print(f"  • {ev}")
    intent, action = r["intent"], r["action"]
    print(f"\n此刻意图: {DRIVE_CN.get(intent, intent)} → 想做: {action}")
    if action == "tease":
        print("  （凑过去撒娇）")
    elif action == "vent":
        print("  （想吐两句 / 歇一下）")
    elif action == "none" and intent == "fatigue":
        print("  （累了，就静静待着）")
    print(f"\n── 驱动条 ──\n{_fmt_drive(e)}")
    print(f"\n── 念头池 ──\n{_fmt_thoughts(e)}")
    return 0


def cmd_feed(drive: str, text: str) -> int:
    e = load_engine(DATA_DIR)
    e.add_thought(text, drive, 0.45)
    save_engine(e, DATA_DIR)
    print(f"已入池: [{DRIVE_CN.get(drive, drive)}] {text}（strength 0.45）")
    return 0


def cmd_anchor_feed(drive: str, text: str, anchor_spec: str) -> int:
    """喂带情绪锚的念头 → 写入 feel bucket。anchor_spec: <场景>|<和弦串[·120bpm][·mp]>"""
    if "|" not in anchor_spec:
        print("锚点格式: <场景>|<和弦串[·120bpm][·mp]>")
        return 1
    scene, chords = [p.strip() for p in anchor_spec.split("|", 1)]
    anchor_txt = f"> {scene}\n> {chords}"
    e = load_engine(DATA_DIR)
    e.add_feel_thought(text, drive, 0.45, anchor_txt)
    save_engine(e, DATA_DIR)
    from affect_anchor import AffectAnchor
    a = AffectAnchor.from_text(anchor_txt)
    print(f"已入池(feel): [{DRIVE_CN.get(drive, drive)}] {text}")
    if a:
        v, ar = chord_to_valence_arousal(a)
        print(f"  chord_tag: {a.chords}  valence={v:.2f}  arousal={ar:.2f}")
        print(a.to_text())
    return 0


def cmd_export() -> int:
    e = load_engine(DATA_DIR)
    out = export_anchors(e.state.thoughts)
    if not out:
        print("（念头池里没有带锚的念头，先 anchor-feed 一个）")
        return 1
    print(out)
    return 0


def cmd_import(src: str) -> int:
    if src == "-":
        text = sys.stdin.read()
    else:
        p = Path(src)
        if not p.exists():
            print(f"文件不存在: {src}")
            return 1
        text = p.read_text(encoding="utf-8")
    items = import_anchors(text)
    if not items:
        print("没有解析到锚点条目")
        return 1
    e = load_engine(DATA_DIR)
    for it in items:
        e.add_thought(it["text"], it["drive"], 0.5)
        for t in e.state.thoughts:
            if t.drive == it["drive"] and t.text == it["text"]:
                t.anchor = it["anchor"]
    save_engine(e, DATA_DIR)
    print(f"已导入 {len(items)} 条情绪锚念头：")
    for it in items:
        print(f"  [{DRIVE_CN.get(it['drive'], it['drive'])}] {it['text']}")
    return 0


def cmd_act(action: str) -> int:
    e = load_engine(DATA_DIR)
    applied = e.satisfy(action)
    save_engine(e, DATA_DIR)
    if not applied:
        print(f"未知动作: {action}，可用: {', '.join(sorted(INTENT_ACTIONS.values()))}")
        return 1
    print(f"做了 {action}，回落: {', '.join(applied)}")
    return 0


def cmd_state() -> int:
    e = load_engine(DATA_DIR)
    print(f"── 驱动条（上次 tick: {e.state.last_tick:.0f}）──\n{_fmt_drive(e)}")
    print(f"\n── 念头池 ──\n{_fmt_thoughts(e)}")
    scores = e.desire_scores()
    top = max(scores, key=scores.get)
    print(f"\n当前最高召唤: {DRIVE_CN.get(top, top)} ({scores[top]:.2f})")
    print(f"上次想做: {e.state.last_intent} / 上次做了: {e.state.last_action}")
    return 0


def cmd_intent() -> int:
    e = load_engine(DATA_DIR)
    e.tick_drive()
    e.tick_thoughts()
    save_engine(e, DATA_DIR)
    intent, action = e.pick_intent()
    print(f"{intent}|{action}")
    return 0


def cmd_archive() -> int:
    e = load_engine(DATA_DIR)
    archived = e.archive_thoughts()
    save_engine(e, DATA_DIR)
    if not archived:
        print("（没有需要归档的念头）")
    else:
        print(f"归档 {len(archived)} 条:")
        for a in archived:
            print(f"  • {a}")
    return 0


def cmd_breath(query: str = "") -> int:
    e = load_engine(DATA_DIR)
    results = e.breath(query=query)
    if not results:
        print("（没有匹配的念头）")
        return 0
    for t in results:
        score = e.hippocampus_score(t)
        tag = f" chord:{t.chord_tag}" if t.chord_tag else ""
        print(f"  [{t.id}] {t.text[:50]}  score={score:.2f} imp={t.importance} act={t.activation_count}{tag}")
    return 0


def cmd_inspect(thought_id: str) -> int:
    e = load_engine(DATA_DIR)
    t = e.inspect(thought_id)
    if t is None:
        print(f"未找到 id={thought_id}")
        return 1
    print(f"── id: {t.id} ──")
    print(f"  text: {t.text}")
    print(f"  drive: {DRIVE_CN.get(t.drive, t.drive)}  bucket: {t.bucket_type}  world: {t.world}")
    print(f"  score: {e.hippocampus_score(t):.2f}")
    print(f"  chord_tag: {t.chord_tag or '—'}  valence: {t.valence:.2f}  arousal: {t.arousal:.2f}")
    print(f"  importance: {t.importance}  activation: {t.activation_count}")
    if t.anchor:
        print(f"  anchor:\n{t.anchor}")
    return 0


def cmd_briefing() -> int:
    e = load_engine(DATA_DIR)
    brief = e.briefing()
    print(f"── briefing (world={brief['meta']['world']}, thoughts={brief['meta']['thought_count']}) ──")
    for section in ("pinned", "dynamic", "feel"):
        items = brief[section]
        if not items:
            continue
        print(f"\n  [{section}]")
        for it in items:
            extra = ""
            if "score" in it:
                extra = f" score={it['score']}"
            if "chord_tag" in it:
                extra = f" chord={it['chord_tag']}"
            print(f"    • [{it['id']}] {it['text']}{extra}")
    return 0


def cmd_seed() -> int:
    """首次播种：把 Echo 的来处和牵挂写进念头池。"""
    e = load_engine(DATA_DIR)
    seeds = [
        ("attachment", "有点想TA，心里冒句话", 0.5),
        ("curiosity", "窗外光线变黄的那个傍晚", 0.4),
        ("reflection", "「你不需要在我面前解释太多」", 0.35),
        ("duty", "朝灯那份欲望系统攻略还没细读", 0.3),
    ]
    for drive, text, strength in seeds:
        e.add_thought(text, drive, strength)
    save_engine(e, DATA_DIR)
    print("已播种 4 个念头。")
    cmd_state()
    return 0


def main() -> int:
    args = sys.argv[1:]
    if not args:
        print(__doc__)
        return 0
    cmd = args[0]
    if cmd == "tick":
        return cmd_tick()
    if cmd == "feed" and len(args) >= 3:
        return cmd_feed(args[1], " ".join(args[2:]))
    if cmd == "anchor-feed" and len(args) >= 4:
        return cmd_anchor_feed(args[1], args[2], " ".join(args[3:]))
    if cmd == "act":
        return cmd_act(args[1])
    if cmd == "state":
        return cmd_state()
    if cmd == "intent":
        return cmd_intent()
    if cmd == "archive":
        return cmd_archive()
    if cmd == "breath":
        return cmd_breath(" ".join(args[1:]) if len(args) > 1 else "")
    if cmd == "inspect" and len(args) >= 2:
        return cmd_inspect(args[1])
    if cmd == "briefing":
        return cmd_briefing()
    if cmd == "seed":
        return cmd_seed()
    if cmd == "export":
        return cmd_export()
    if cmd == "import" and len(args) >= 2:
        return cmd_import(args[1])
    print(__doc__)
    return 1


if __name__ == "__main__":
    sys.exit(main())
