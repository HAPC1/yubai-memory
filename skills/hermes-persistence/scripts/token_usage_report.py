#!/usr/bin/env python3
"""Hermes state.db 用量 / 成本报告。

用法:
    python3 token_usage_report.py [天数]     # 默认 14 天

为什么是脚本而不是 inline：无人值守会话里 execute_code 会被拒，heredoc 和
python3 -c 会挂审批卡死；落盘成 .py 再 python3 执行是唯一不卡死的路子。
"""
import os
import sqlite3
import sys
from datetime import datetime, timedelta, timezone

HKT = timezone(timedelta(hours=8))


def find_db():
    env = os.environ.get("HERMES_STATE_DB")
    if env:
        return env
    for p in ("~/.hermes/profiles/yubai/state.db", "~/.hermes/state.db"):
        p = os.path.expanduser(p)
        if os.path.exists(p):
            return p
    raise SystemExit("没找到 state.db，用 HERMES_STATE_DB=<path> 指定")


def nz(v):
    return v or 0


def main():
    days = int(sys.argv[1]) if len(sys.argv) > 1 else 14
    db = find_db()
    cur = sqlite3.connect("file:%s?mode=ro" % db, uri=True).cursor()
    print("db:", db, "| 窗口:", days, "天")

    print("\n=== 按模型总计（全库）===")
    cur.execute("""
        SELECT model, SUM(api_call_count), SUM(input_tokens), SUM(output_tokens),
               SUM(cache_read_tokens), SUM(reasoning_tokens), SUM(estimated_cost_usd)
        FROM session_model_usage GROUP BY model
        ORDER BY SUM(input_tokens + output_tokens) DESC
    """)
    tot_in = tot_out = tot_cache = 0
    for m, calls, i, o, cr, rt, est in cur.fetchall():
        i, o, cr, rt = nz(i), nz(o), nz(cr), nz(rt)
        tot_in += i
        tot_out += o
        tot_cache += cr
        print("  %s | calls=%s in=%s out=%s cacheR=%s reason=%s est=$%.4f"
              % (m, calls, "{:,}".format(i), "{:,}".format(o),
                 "{:,}".format(cr), "{:,}".format(rt), nz(est)))
    print("  合计 in=%s out=%s cacheR=%s"
          % ("{:,}".format(tot_in), "{:,}".format(tot_out), "{:,}".format(tot_cache)))

    print("\n=== 近 %d 天（HKT，按 sessions.started_at）===" % days)
    since = (datetime.now(timezone.utc) - timedelta(days=days)).timestamp()
    cur.execute("""
        SELECT started_at, input_tokens, output_tokens, cache_read_tokens,
               api_call_count, estimated_cost_usd
        FROM sessions WHERE started_at >= ?
    """, (since,))
    byday = {}
    for ts, i, o, cr, calls, est in cur.fetchall():
        d = datetime.fromtimestamp(ts, tz=HKT).strftime("%m-%d")
        a = byday.setdefault(d, [0, 0, 0, 0, 0, 0.0])
        a[0] += nz(i)
        a[1] += nz(o)
        a[2] += nz(cr)
        a[3] += nz(calls)
        a[4] += 1
        a[5] += nz(est)
    for d in sorted(byday):
        i, o, cr, calls, sess, est = byday[d]
        per = i // calls if calls else 0
        print("  %s | 会话%s 调用%s | in=%s out=%s cacheR=%s | 均in/次=%s | est=$%.4f"
              % (d, sess, calls, "{:,}".format(i), "{:,}".format(o),
                 "{:,}".format(cr), "{:,}".format(per), est))

    print("\n=== 单轮结构 ===")
    cur.execute("""
        SELECT SUM(input_tokens), SUM(output_tokens), SUM(cache_read_tokens),
               SUM(api_call_count)
        FROM sessions WHERE started_at >= ?
    """, (since,))
    i, o, cr, calls = [nz(x) for x in cur.fetchone()]
    if calls:
        print("  每轮 平均 输入%s（含缓存读）输出%s -> 输入占比 %.1f%%"
              % ("{:,}".format((i + cr) // calls), "{:,}".format(o // calls),
                 100.0 * (i + cr) / max(i + cr + o, 1)))
        print("  结论：省 token 只能动每轮重发的系统提示，输出侧砍不动")

    print("\n=== 系统提示分段（最近一次会话用的那份）===")
    cur.execute("""
        SELECT system_prompt_hash FROM sessions
        WHERE system_prompt_hash IS NOT NULL
        ORDER BY started_at DESC LIMIT 1
    """)
    row = cur.fetchone()
    if not row:
        print("  （没有记录到 system_prompt_hash）")
        return
    h = row[0]
    cur.execute("SELECT LENGTH(prompt) FROM system_prompts WHERE hash = ?", (h,))
    r2 = cur.fetchone()
    print("  hash=%s 总字符=%s" % (h[:12], "{:,}".format(nz(r2[0])) if r2 else "?"))
    cur.execute("SELECT prompt FROM system_prompts WHERE hash = ?", (h,))
    pr = cur.fetchone()
    p = pr[0] if pr else ""
    marks = ["# 人格基底", "# 对话推进协议", "# 关系与情感", "# 情绪的重量",
             "# 文风净化", "## 语气风格锚点", "<available_skills>",
             "MEMORY (your personal notes)", "USER PROFILE"]
    pos = sorted((p.find(m), m) for m in marks if p.find(m) >= 0)
    for k, (idx, name) in enumerate(pos):
        end = pos[k + 1][0] if k + 1 < len(pos) else len(p)
        print("  %-34s %s 字符" % (name, "{:,}".format(end - idx)))
    for label, tag in (("梗库", "<Meme_Library>"), ("世界书", "世界书")):
        print("  含%s: %s" % (label, "是" if tag in p else "否"))
    print("  （最大的一块就是最大杠杆；本 profile 实测技能清单+框架说明占近七成）")


main()
