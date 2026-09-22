import sqlite3
from datetime import datetime, timezone, timedelta

HKT = timezone(timedelta(hours=8))
db = "/home/ubuntu/.hermes/profiles/yubai/state.db"
conn = sqlite3.connect(f"file:{db}?mode=ro", uri=True)
cur = conn.cursor()

cur.execute("""
    SELECT system_prompt_hash, id FROM sessions
    WHERE system_prompt_hash IS NOT NULL
    ORDER BY started_at DESC LIMIT 1
""")
h, sid = cur.fetchone()
print("latest hash:", h, "session:", sid)
cur.execute("SELECT prompt FROM system_prompts WHERE hash = ?", (h,))
p = cur.fetchone()[0]
print("总字符:", f"{len(p):,}")

marks = [
    ("人格基底/SOUL", "# 人格基底"),
    ("对话推进协议", "# 对话推进协议"),
    ("关系与情感", "# 关系与情感"),
    ("情绪的重量", "# 情绪的重量"),
    ("文风净化", "# 文风净化补遗"),
    ("语气风格锚点", "## 语气与风格锚点"),
    ("技能清单", "<available_skills>"),
    ("世界书", "世界书"),
    ("Memory", "MEMORY (your personal notes)"),
    ("USER PROFILE", "USER PROFILE"),
]
pos = []
for name, m in marks:
    i = p.find(m)
    pos.append((i, name))
pos.sort()
for idx, (i, name) in enumerate(pos):
    if i < 0:
        print(f"  {name}: 未找到")
        continue
    nxt = pos[idx+1][0] if idx+1 < len(pos) and pos[idx+1][0] > 0 else len(p)
    print(f"  {name}: {nxt-i:,} 字符 (起点 {i:,})")

# 世界书那一大块单独量：从 <Meme_Library> 到 </Spoken_Language_System>
a = p.find("<Meme_Library>")
b = p.find("</Spoken_Language_System>")
if a > 0 and b > a:
    print("梗库本体:", f"{b-a:,} 字符")
a2 = p.find("<Spoken_Language_System>")
if a2 > 0 and b > a2:
    print("整个 Spoken_Language_System 块:", f"{b-a2:,} 字符")
conn.close()
