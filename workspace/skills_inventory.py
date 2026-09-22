import os, re, json
ROOT = "/home/ubuntu/.hermes/profiles/yubai/skills"
rows = []
for dirpath, dirnames, filenames in os.walk(ROOT):
    if "SKILL.md" in filenames:
        rel = os.path.relpath(dirpath, ROOT)
        cat = os.path.dirname(rel) if os.path.sep in rel else (rel.split(os.sep)[0] if os.sep in rel else "general")
        parts = rel.split(os.sep)
        top = parts[0]
        catpath = "/".join(parts[:-1]) if len(parts) > 1 else "general"
        name = parts[-1]
        try:
            head = open(os.path.join(dirpath, "SKILL.md"), encoding="utf-8").read(1200)
            m = re.search(r"^name:\s*(.+)$", head, re.M)
            fm = m.group(1).strip().strip("'\"") if m else name
        except Exception:
            fm = name
        rows.append((catpath, fm, rel))
rows.sort()
print("total:", len(rows))
for catpath, fm, rel in rows:
    print(f"{catpath:34} {fm}")
