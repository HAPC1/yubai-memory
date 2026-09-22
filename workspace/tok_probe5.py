import sqlite3
db = "/home/ubuntu/.hermes/profiles/yubai/state.db"
conn = sqlite3.connect(f"file:{db}?mode=ro", uri=True)
cur = conn.cursor()
cur.execute("SELECT hash, LENGTH(prompt) FROM system_prompts WHERE prompt LIKE '%<Meme_Library>%'")
rows = cur.fetchall()
print("含梗库的 prompt 数:", len(rows))
for h, l in rows:
    print("  ", h[:12], f"{l:,}字符")
cur.execute("SELECT hash, LENGTH(prompt) FROM system_prompts WHERE prompt LIKE '%世界书%'")
print("含'世界书'的 prompt 数:", len(cur.fetchall()))
cur.execute("SELECT MAX(started_at), MAX(id) FROM sessions")
print("最后会话:", cur.fetchone())
conn.close()
