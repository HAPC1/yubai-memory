import sqlite3
from datetime import datetime, timezone, timedelta

HKT = timezone(timedelta(hours=8))
db = "/home/ubuntu/.hermes/profiles/yubai/state.db"
conn = sqlite3.connect(f"file:{db}?mode=ro", uri=True)
cur = conn.cursor()

cur.execute("PRAGMA table_info(system_prompts)")
print("system_prompts cols:", [r[1] for r in cur.fetchall()])
cur.execute("SELECT COUNT(*), SUM(LENGTH(prompt)) FROM system_prompts") if False else None
try:
    cur.execute("SELECT * FROM system_prompts LIMIT 1")
    row = cur.fetchone()
    print("sample row len:", len(str(row)))
except Exception as e:
    print("err", e)

# 找 system_prompts 的实际列名和长度
cur.execute("SELECT LENGTH(prompt), hash FROM system_prompts ORDER BY 1 DESC LIMIT 10")
for r in cur.fetchall():
    print("prompt chars:", f"{r[0]:,}", "hash:", (r[1] or "")[:16])
cur.execute("SELECT LENGTH(prompt) FROM system_prompts WHERE LENGTH(prompt) > 5000")
sizes = [r[0] for r in cur.fetchall()]
if sizes:
    print(f"大系统提示({len(sizes)}条) 字符: min={min(sizes):,} max={max(sizes):,} avg={sum(sizes)//len(sizes):,}")

print()
print("=== 今天(09-20)各会话 ===")
start = datetime(2026, 9, 20, tzinfo=HKT).timestamp()
cur.execute("""
    SELECT id, session_key, model, started_at, message_count, api_call_count,
           input_tokens, output_tokens, cache_read_tokens, estimated_cost_usd, title
    FROM sessions WHERE started_at >= ? ORDER BY started_at
""", (start,))
for r in cur.fetchall():
    t = datetime.fromtimestamp(r[3], tz=HKT).strftime("%H:%M")
    print(f"{t} | {r[1]} | {r[2]} | msgs={r[4]} calls={r[5]} in={r[6]:,} out={r[7]:,} cacheR={r[8]:,} est=${r[9] or 0:.4f} | {r[10]}")

print()
print("=== 最近 5 天每天每会话平均 ===")
for d in range(5):
    day = datetime(2026, 9, 16, tzinfo=HKT) + timedelta(days=d)
    s = day.timestamp(); e = s + 86400
    cur.execute("""
        SELECT SUM(input_tokens), SUM(output_tokens), SUM(cache_read_tokens),
               SUM(api_call_count), COUNT(*), SUM(estimated_cost_usd)
        FROM sessions WHERE started_at >= ? AND started_at < ?
    """, (s, e))
    r = cur.fetchone()
    if r[0]:
        calls = r[3] or 1
        print(f"{day.strftime('%m-%d')} | 会话{r[4]} | 调用{r[3]} | in={r[0]:,} out={r[1]:,} cacheR={r[2] or 0:,} | 均 in/次={r[0]//calls:,} out/次={r[1]//calls:,} | est=${r[5] or 0:.4f}")

print()
print("=== messages 平均 token（近 3 天）===")
cur.execute("""
    SELECT role, COUNT(*), AVG(token_count), SUM(token_count)
    FROM messages WHERE timestamp >= ? GROUP BY role
""", (datetime.now(timezone.utc).timestamp() - 3*86400,))
for r in cur.fetchall():
    print(r)
conn.close()
