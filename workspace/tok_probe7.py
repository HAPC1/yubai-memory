import sqlite3, re
db = "/home/ubuntu/.hermes/profiles/yubai/state.db"
conn = sqlite3.connect(f"file:{db}?mode=ro", uri=True)
cur = conn.cursor()
cur.execute("SELECT hash, prompt FROM system_prompts ORDER BY ROWID DESC LIMIT 1")
h, p = cur.fetchone()
print("hash", h, "len", len(p))

markers = [
    "soul_version", "SOUL", "MEMORY (your personal notes)", "USER PROFILE",
    "<available_skills>", "## Skills", "available_skills", "Meme_Library", "世界书",
    "Roleplay Configuration", "ChatApp", "Hermes runtime environment",
    "Hindsight Memory", "Real-time", "实时状态", "live_context", "Live Context",
    "tool_use_enforcement", "Finishing the job", "Parallel tool calls",
    "## 语气与风格锚点", "文风净化补遗",
]
print("\n=== marker positions ===")
for m in markers:
    idx = p.find(m)
    print(f"{m!r:45} at {idx}")

print("\n=== chars by rough blocks ===")
# print first 1500 chars
print("HEAD:", p[:1200].replace("\n", " | ")[:1200])
print()
print("TAIL:", p[-1500:].replace("\n", " | ")[:1500])
conn.close()
