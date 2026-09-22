#!/usr/bin/env python3
"""在本地落盘的列表 payload / 会话库里捞某条内容的访问 token。

用法:
    python3 find_local_token.py <item_id> [--dirs /tmp ~/.hermes/profiles/<profile>] [--window 400]

原理: 搜索/feed 类接口把 token 和条目 id 并排放在同一条记录里，离线副本
(响应落盘的 json、会话库 state.db) 因此可以当 token 来源。按 id 命中文件后，
在命中点前后取窗口，再按 token 形状抠出来。
"""
from __future__ import annotations

import argparse
import os
import re
import sys

TOKEN_RE = re.compile(r"(?:xsec_?token|xsecToken|share_?id|access_?token)[^\w]{0,4}([A-Za-z0-9_+/=\-]{16,})", re.I)
SKIP_EXT = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".zip", ".gz", ".xz",
            ".so", ".pdf", ".mp4", ".woff", ".woff2", ".ttf", ".db-shm"}


def walk(roots, max_bytes=128 * 1024 * 1024):
    for root in roots:
        root = os.path.expanduser(root)
        if os.path.isfile(root):
            yield root
            continue
        for dirpath, _dirnames, filenames in os.walk(root):
            for fn in filenames:
                p = os.path.join(dirpath, fn)
                if os.path.splitext(fn)[1].lower() in SKIP_EXT:
                    continue
                try:
                    if os.path.getsize(p) > max_bytes:
                        continue
                except OSError:
                    continue
                yield p


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("item_id")
    ap.add_argument("--dirs", nargs="+",
                    default=["/tmp", os.path.join("~", ".hermes", "profiles")])
    ap.add_argument("--window", type=int, default=400)
    a = ap.parse_args()

    needle = a.item_id.encode()
    seen, hits = {}, 0
    for path in walk(a.dirs):
        try:
            with open(path, "rb") as fh:
                blob = fh.read()
        except (OSError, MemoryError):
            continue
        start = 0
        while True:
            idx = blob.find(needle, start)
            if idx < 0:
                break
            start = idx + 1
            hits += 1
            window = blob[max(0, idx - a.window):idx + a.window].decode("utf-8", "ignore")
            for tok in TOKEN_RE.findall(window):
                seen.setdefault(tok, f"{path}@{idx}")

    for tok, where in seen.items():
        print(f"{tok}\t{where}")
    if not seen:
        print(f"没找到 {a.item_id} 的 token（扫过 {hits} 处 id 命中）——"
              "换成带 token 的 App 分享链接再试", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
