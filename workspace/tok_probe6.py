import sqlite3, re, json, time
from datetime import datetime, timezone, timedelta

HKT = timezone(timedelta(hours=8))
db = "/home/ubuntu/.hermes/profiles/yubai/state.db"
conn = sqlite3.connect(f"file:{db}?mode=ro", uri=True)
cur = conn.cursor()

cur.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
tables = [r[0] for r in cur.fetchall()]
print("TABLES:", tables)

print()
print("=== system_prompts ===")
cur.execute("PRAGMA table_info(system_prompts)")
print([r[1] for r in cur.fetchall()])
cur.execute("SELECT COUNT(*) FROM system_prompts")
print("rows:", cur.fetchone()[0])

try:
    cur.execute("SELECT hash, LENGTH(prompt) FROM system_prompts ORDER BY ROWID DESC LIMIT 8")
    for h, l in cur.fetchall():
        print("  ", h[:16], f"{l:,}")
except Exception as e:
    print("err", e)

conn.close()
