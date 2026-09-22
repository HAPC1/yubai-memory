import sqlite3
db = "/home/ubuntu/.hermes/profiles/yubai/state.db"
conn = sqlite3.connect(f"file:{db}?mode=ro", uri=True)
cur = conn.cursor()
cur.execute("SELECT name FROM sqlite_master WHERE type='table'")
tables = [r[0] for r in cur.fetchall()]
for n in tables:
    try:
        cur.execute("SELECT COUNT(*) FROM \"%s\"" % n)
        c = cur.fetchone()[0]
    except Exception:
        c = "ERR"
    print("TABLE", n, c)

for t in tables:
    cur.execute("PRAGMA table_info(\"%s\")" % t)
    cols = [r[1] for r in cur.fetchall()]
    hit = [c for c in cols if any(k in c.lower() for k in ("token", "usage", "cost", "model"))]
    if hit:
        print("COLS", t, cols)
conn.close()
