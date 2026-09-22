import sqlite3, json, sys

conn = sqlite3.connect(r'D:\hermers\hermes_portable\.hermes\state.db')
cur = conn.cursor()

result = {}

# messages columns
cur.execute('PRAGMA table_info(messages)')
result['messages_cols'] = [{'name': c[1], 'type': c[2]} for c in cur.fetchall()]

# sessions columns
cur.execute('PRAGMA table_info(sessions)')
result['sessions_cols'] = [{'name': c[1], 'type': c[2]} for c in cur.fetchall()]

# sample: latest 3 messages
try:
    cur.execute('SELECT id, session_id, role, content, created_at FROM messages ORDER BY id DESC LIMIT 3')
    rows = cur.fetchall()
    cols = [desc[0] for desc in cur.description]
    result['sample_messages'] = [dict(zip(cols, [str(v) for v in r])) for r in rows]
except Exception as e:
    result['sample_messages_err'] = str(e)

# sample: sessions table
try:
    cur.execute('SELECT id, platform, chat_type, session_key, started_at, ended_at FROM sessions LIMIT 3')
    rows = cur.fetchall()
    cols = [desc[0] for desc in cur.description]
    result['sample_sessions'] = [dict(zip(cols, [str(v) for v in r])) for r in rows]
except Exception as e:
    result['sample_sessions_err'] = str(e)

conn.close()

with open(r'D:\hermers\hermes_portable\.hermes\workspace\db_schema_result.json', 'w', encoding='utf-8') as f:
    json.dump(result, f, indent=2, ensure_ascii=False)
