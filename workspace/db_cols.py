import sqlite3
conn = sqlite3.connect(r'D:\hermers\hermes_portable\.hermes\state.db')
cur = conn.cursor()
cur.execute('PRAGMA table_info(messages)')
print('--- messages cols ---')
for c in cur.fetchall(): print(c[:4])
conn.close()
