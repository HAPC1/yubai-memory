import sqlite3
from datetime import datetime, timezone, timedelta

HKT = timezone(timedelta(hours=8))
db = "/home/ubuntu/.hermes/profiles/yubai/state.db"
conn = sqlite3.connect(f"file:{db}?mode=ro", uri=True)
cur = conn.cursor()

print("=== 按模型总计 ===")
cur.execute("""
    SELECT model, SUM(api_call_count), SUM(input_tokens), SUM(output_tokens),
           SUM(cache_read_tokens), SUM(cache_write_tokens), SUM(reasoning_tokens),
           SUM(estimated_cost_usd), SUM(actual_cost_usd), MAX(last_seen)
    FROM session_model_usage GROUP BY model ORDER BY SUM(input_tokens+output_tokens) DESC
""")
grand = [0, 0, 0, 0, 0]
for r in cur.fetchall():
    m, calls, it, ot, cr, cw, rt, ec, ac, ls = r
    it = it or 0; ot = ot or 0; cr = cr or 0; cw = cw or 0; rt = rt or 0
    print(f"{m} | calls={calls} | in={it:,} out={ot:,} cacheR={cr:,} cacheW={cw:,} reason={rt:,} | est=${ec or 0:.4f} act=${ac or 0:.4f} | last={ls}")
    grand[0] += it; grand[1] += ot; grand[2] += cr; grand[3] += cw; grand[4] += rt
print(f"TOTAL in={grand[0]:,} out={grand[1]:,} cacheR={grand[2]:,} cacheW={grand[3]:,} reason={grand[4]:,} all={sum(grand):,}")

print()
print("=== 按天（HKT）===")
cur.execute("""
    SELECT model, first_seen, last_seen, input_tokens, output_tokens, cache_read_tokens,
           cache_write_tokens, api_call_count, estimated_cost_usd
    FROM session_model_usage
""")
days = {}
for m, fs, ls, it, ot, cr, cw, calls, ec in cur.fetchall():
    for ts in (fs, ls):
        if not ts:
            continue
        try:
            d = datetime.fromtimestamp(float(ts), tz=HKT).strftime("%m-%d")
        except Exception:
            continue
        k = (d, m)
        a = days.setdefault(k, [0, 0, 0, 0, 0, 0.0])
        a[0] += 1
    if fs:
        try:
            d = datetime.fromtimestamp(float(fs), tz=HKT).strftime("%m-%d")
        except Exception:
            d = "?"
        a = days.setdefault((d, m), [0, 0, 0, 0, 0, 0.0])
        a[1] += it or 0; a[2] += ot or 0; a[3] += cr or 0; a[4] += cw or 0; a[5] += ec or 0

rows = sorted(days.items(), key=lambda x: x[0][0])
for (d, m), a in rows:
    print(f"{d} {m} | in={a[1]:,} out={a[2]:,} cacheR={a[3]:,} cacheW={a[4]:,} est=${a[5]:.4f}")

print()
print("=== 按 session_key 平台（近 7 天）===")
cut = (datetime.now(timezone.utc) - timedelta(days=7)).timestamp()
cur.execute("""
    SELECT s.session_key, COUNT(DISTINCT s.id), SUM(s.input_tokens), SUM(s.output_tokens),
           SUM(s.cache_read_tokens), SUM(s.api_call_count)
    FROM sessions s WHERE s.started_at >= ? GROUP BY s.session_key
    ORDER BY SUM(s.input_tokens+s.output_tokens) DESC LIMIT 20
""", (cut,))
for r in cur.fetchall():
    print(r)

conn.close()
