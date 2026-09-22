import json, os, glob, re

d = "/home/ubuntu/.hermes/profiles/yubai/sessions"
files = sorted(glob.glob(os.path.join(d, "request_dump_*.json")), key=os.path.getmtime)
f = files[-1]
print("dump:", os.path.basename(f), os.path.getsize(f), "bytes")

raw = open(f, encoding="utf-8").read()
try:
    obj = json.loads(raw)
except Exception as e:
    print("json err", e)
    obj = None

def walk(o, depth=0):
    if isinstance(o, dict):
        for k, v in o.items():
            if k in ("messages", "input", "tools") and isinstance(v, list):
                print("  " * depth, "KEY", k, "len", len(v))
            walk(v, depth + 1)
    elif isinstance(o, list):
        for v in o[:3]:
            walk(v, depth + 1)

if obj:
    print("top keys:", list(obj.keys()) if isinstance(obj, dict) else type(obj))
    walk(obj)

# find the messages array and measure
msgs = None
if isinstance(obj, dict):
    for k in ("messages", "input"):
        if isinstance(obj.get(k), list):
            msgs = obj[k]
            break
if msgs is None:
    # maybe nested
    def find(o):
        if isinstance(o, dict):
            for k, v in o.items():
                if k == "messages" and isinstance(v, list) and v and isinstance(v[0], dict) and "role" in v[0]:
                    return v
                r = find(v)
                if r: return r
        elif isinstance(o, list):
            for v in o:
                r = find(v)
                if r: return r
        return None
    msgs = find(obj)

if msgs:
    print("\n=== messages ===", len(msgs))
    tot = 0
    for i, m in enumerate(msgs):
        role = m.get("role")
        c = m.get("content")
        if isinstance(c, list):
            n = sum(len(json.dumps(x, ensure_ascii=False)) for x in c)
        else:
            n = len(c or "")
        tot += n
        print(f"{i:3} {role:10} {n:>8,}  {(str(c)[:70]).replace(chr(10),' ')}")
    print("messages total chars:", f"{tot:,}")
if isinstance(obj, dict) and isinstance(obj.get("tools"), list):
    t = len(json.dumps(obj["tools"], ensure_ascii=False))
    print("tools json chars:", f"{t:,}", "count", len(obj["tools"]))
print("whole dump chars:", f"{len(raw):,}")
