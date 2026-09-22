import json, glob, os

d = "/home/ubuntu/.hermes/profiles/yubai/sessions"
f = sorted(glob.glob(os.path.join(d, "request_dump_*.json")), key=os.path.getmtime)[-1]
obj = json.load(open(f, encoding="utf-8"))
body = obj["request"]["body"]
if isinstance(body, str):
    body = json.loads(body)
print("body keys:", list(body.keys()))
msgs = body["messages"]
text = msgs[0]["content"]
if not isinstance(text, str):
    text = json.dumps(text, ensure_ascii=False)
print("system len:", len(text))
for m in ["soul_version", "<available_skills>", "Meme_Library", "世界书", "角色设定前", "ChatApp",
          "实时状态", "Live Context", "Roleplay Configuration", "Hermes runtime environment",
          "Hindsight Memory", "MEMORY (your personal notes)", "USER PROFILE", "## Skills",
          "## 语气与风格锚点"]:
    print(f"  {m!r:32} {text.find(m)}")
print()
for i, m in enumerate(msgs):
    c = m.get("content")
    n = len(c) if isinstance(c, str) else len(json.dumps(c, ensure_ascii=False))
    print(f"{i:3} {m.get('role'):10} {n:>8,}")
tools = body.get("tools") or []
print("\ntools:", len(tools), "json chars:", len(json.dumps(tools, ensure_ascii=False)))
for t in tools:
    fn = t.get("function") or {}
    print("   ", fn.get("name"), len(json.dumps(t, ensure_ascii=False)))
print("\nbody total chars:", len(json.dumps(body, ensure_ascii=False)))
