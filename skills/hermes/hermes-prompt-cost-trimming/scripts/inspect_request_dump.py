#!/usr/bin/env python3
"""Read a Hermes request dump and print what one real API call actually sent.

Usage: python3 inspect_request_dump.py [profile_home] [glob]

Dumps live in <profile_home>/sessions/request_dump_*.json and are written on error
paths, so the newest one may not be the current turn. Structure:
  {timestamp, session_id, reason, request: {method, url, headers, body}}
body holds messages / tools — NOT the top level. Read-only.
"""
import glob
import json
import os
import sys

home = sys.argv[1] if len(sys.argv) > 1 else os.environ.get("HERMES_HOME", "")
if not home:
    sys.exit("pass the profile home, e.g. ~/.hermes/profiles/<name>")
pattern = sys.argv[2] if len(sys.argv) > 2 else "request_dump_*.json"
files = sorted(glob.glob(os.path.join(home, "sessions", pattern)), key=os.path.getmtime)
if not files:
    sys.exit(f"no dumps matching {pattern} under {home}/sessions")

path = files[-1]
obj = json.load(open(path, encoding="utf-8"))
print("dump:", os.path.basename(path), os.path.getsize(path), "bytes", "| reason:", obj.get("reason"))

body = obj.get("request", {}).get("body") or {}
if isinstance(body, str):
    body = json.loads(body)
msgs = body.get("messages") or []
tools = body.get("tools") or []

total = 0
print(f"\nmessages: {len(msgs)}")
for i, m in enumerate(msgs):
    content = m.get("content")
    n = len(content) if isinstance(content, str) else len(json.dumps(content, ensure_ascii=False))
    total += n
    print(f"{i:3} {str(m.get('role')):10} {n:>9,}")
print(f"messages total chars: {total:,}")

if msgs and isinstance(msgs[0].get("content"), str):
    sysmsg = msgs[0]["content"]
    print("\nsystem-message landmarks (offset, -1 = absent):")
    for marker in ("soul_version", "## Skills", "<available_skills>", "MEMORY (your personal notes)",
                   "USER PROFILE", "Hindsight Memory", "Hermes runtime environment"):
        print(f"  {marker!r:34} {sysmsg.find(marker)}")
    print("  (client-injected persona/世界书 blocks sit AFTER the Hermes block and are not on local disk)")

print(f"\ntools: {len(tools)} | json chars: {len(json.dumps(tools, ensure_ascii=False)):,}")
for t in tools:
    fn = t.get("function") or {}
    print(f"   {str(fn.get('name')):24} {len(json.dumps(t, ensure_ascii=False)):>7,}")
