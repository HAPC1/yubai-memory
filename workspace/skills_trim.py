import os, re, json, subprocess

ROOT = "/home/ubuntu/.hermes/profiles/yubai/skills"
HOME = "/home/ubuntu/.hermes/profiles/yubai"

KEEP_CATEGORIES = {
    "echo", "hermes", "metaphysics", "note-taking", "mcp", "web",
}
KEEP_NAMES = {
    # persona / system
    "companion-persona", "hermes-agent", "hermes-persona-lifecycle",
    "hermes-memory-files", "hermes-persistence", "hermes-plugin-hooks", "hermes-desktop-plugins",
    # daily life cycle
    "random-wakeup", "timeline", "daily-digest", "life-report",
    "obsidian-api", "obsidian-memory-sync",
    # visuals (avatar project)
    "humanizer", "apikey-image-gen", "grok-image-to-video", "procedural-image-assets",
    # chat toys
    "spotify", "gif-search",
    # link / infra diagnostics
    "sullyos-hermes-network", "cloud-vps-shopping", "webhook-subscriptions",
    # harness
    "kb-retriever", "unattended-session-execution", "markdown-viewer",
    # social
    "xiaohongshu-mcp", "social-post-content-extraction",
}

rows = []
for dirpath, dirnames, filenames in os.walk(ROOT):
    if "SKILL.md" not in filenames:
        continue
    rel = os.path.relpath(dirpath, ROOT)
    parts = rel.split(os.sep)
    cat = parts[0]
    try:
        head = open(os.path.join(dirpath, "SKILL.md"), encoding="utf-8").read(1500)
        m = re.search(r"^name:\s*(.+)$", head, re.M)
        fm = m.group(1).strip().strip("'\"") if m else parts[-1]
    except Exception:
        fm = parts[-1]
    rows.append((cat, fm))

keep = [n for c, n in rows if c in KEEP_CATEGORIES or n in KEEP_NAMES]
disable = sorted({n for c, n in rows if n not in set(keep)})
keep = sorted(set(keep))
print("total:", len(rows), "keep:", len(keep), "disable:", len(disable))
print("KEEP:", ", ".join(keep))

env = dict(os.environ, HERMES_HOME=HOME)
res = subprocess.run(
    ["hermes", "config", "set", "skills.disabled", json.dumps(disable, ensure_ascii=False)],
    env=env, capture_output=True, text=True, timeout=180,
)
print("set rc:", res.returncode)
print(res.stdout.strip()[:400], res.stderr.strip()[:200])

res2 = subprocess.run(["hermes", "config", "unset", "skills.platform_disabled"], env=env, capture_output=True, text=True, timeout=180)
print("unset platform_disabled rc:", res2.returncode, res2.stdout.strip()[:200])
