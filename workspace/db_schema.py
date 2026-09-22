import sqlite3
conn = sqlite3.connect(r'D:\hermers\hermes_portable\.hermes\state.db')
cur = conn.cursor()
cur.execute('PRAGMA table_info(messages)')
print('--- messages ---')
for c in cur.fetchall(): print(c[:4])
cur.execute('PRAGMA table_info(sessions)')
print('--- sessions ---')
for c in cur.fetchall(): print(c[:4])
# sample
cur.execute("SELECT id, role, content, created_at FROM messages ORDER BY id DESC LIMIT 5")
print('--- sample messages ---')
for r in cur.fetchall(): print(r[:4])
conn.close()
