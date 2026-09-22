import sqlite3
from datetime import datetime, timedelta, timezone

HKT = timezone(timedelta(hours=8))
db = "/home/ubuntu/.hermes/profiles/yubai/state.db"
conn = sqlite3.connect(f"file:{db}?mode=ro", uri=True)
cur = conn.cursor()

cur.execute("""
    SELECT id, started_at, system_prompt_hash FROM sessions
    WHERE system_prompt_hash IS NOT NULL ORDER BY started_at DESC LIMIT 12
""")
rows = cur.fetchall()
seen = {}
for sid, ts, h in rows:
    if h in seen:
        continue
    cur.execute("SELECT LENGTH(prompt) FROM system_prompts WHERE hash=?", (h,))
    r = cur.fetchone()
    seen[h] = r[0] if r else None
    cur.execute("SELECT prompt FROM system_prompts WHERE hash=?", (h,))
    p = cur.fetchone()
    p = p[0] if p else ""
    t = datetime.fromtimestamp(ts, tz=HKT).strftime("%m-%d %H:%M")
    print(f"{t} | {sid} | {seen[h]:,}字符 | 梗库={'有' if '<Meme_Library>' in p else '无'} | 技能清单={'有' if '<available_skills>' in p else '无'}")

print()
print("=== 最近 3 天各来源 prompt 的平均字符 ===")
cut = (datetime.now(timezone.utc) - timedelta(days=3)).timestamp()
cur.execute("""
    SELECT s.source, COUNT(DISTINCT s.system_prompt_hash) FROM sessions s
    WHERE s.started_at >= ? GROUP BY s.source
""", (cut,))
for r in cur.fetchall():
    print(r)
conn.close()
