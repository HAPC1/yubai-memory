"""
daily_digest.py — 每日对话沉淀到 Obsidian

用法：
  python3 daily_digest.py          # 沉淀昨天
  python3 daily_digest.py 2026-08-20  # 沉淀指定日期

注意：
  - sessions 表无 platform 列，平台信息在 session_key (格式: agent:main:weixin:dm:xxx)
  - messages.timestamp 是 UNIX epoch (REAL)，不是字符串
"""
import sqlite3
import json
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

STATE_DB = Path(r'D:\hermers\hermes_portable\.hermes\state.db')
OBSIDIAN_VAULT = Path(r'D:\YuBai')
OBSIDIAN_URL = "http://127.0.0.1:27123"
OBSIDIAN_TOKEN = "c7182accb93a5060ee10e4b8e1d4cb535afa3c5ba03db376aef3109bc9c6df42"


def date_to_epoch(date_str):
    """将 YYYY-MM-DD 转成当日起止 epoch seconds（UTC）"""
    dt = datetime.strptime(date_str, "%Y-%m-%d").replace(tzinfo=timezone.utc)
    start = dt.timestamp()
    end = start + 86400
    return start, end


def query_messages(db_path, date_str):
    start, end = date_to_epoch(date_str)

    conn = sqlite3.connect(str(db_path))
    cur = conn.cursor()
    cur.execute("""
        SELECT s.id, m.role, m.content, m.timestamp,
               s.session_key
        FROM messages m
        JOIN sessions s ON s.id = m.session_id
        WHERE m.role IN ('user','assistant')
          AND s.session_key LIKE '%weixin%'
          AND m.timestamp >= ? AND m.timestamp < ?
        ORDER BY m.timestamp ASC
    """, (start, end))

    rows = []
    for r in cur.fetchall():
        ts_dt = datetime.fromtimestamp(r[3], tz=timezone.utc)
        rows.append({
            'session_id': r[0],
            'role': r[1],
            'content': (r[2] or ''),
            'timestamp': ts_dt.strftime("%H:%M:%S"),
            'session_key': r[4],
        })
    conn.close()
    return rows


def write_obsidian(date_str, msgs):
    """通过 Obsidian Local REST API 写入，失败则落本地"""
    import urllib.request

    now_iso = datetime.now().isoformat()
    # frontmatter + 对话正文
    lines = [
        "---",
        f"date: {date_str}",
        "source: weixin",
        f"turns: {len(msgs)}",
        f"generated: {now_iso}",
        "---",
        "",
        f"# {date_str} 余白对话沉淀",
        "",
    ]

    for m in msgs:
        label = "我" if m['role'] == 'user' else "余白"
        content = m['content'].strip()
        if len(content) > 500:
            content = content[:500] + "..."
        lines.append(f"### {m['timestamp']} {label}")
        lines.append("")
        lines.append(content)
        lines.append("")

    body = "\n".join(lines)

    # 本地后备
    local_path = OBSIDIAN_VAULT / f"{date_str}.md"

    # 尝试 Obsidian API
    payload = json.dumps({"title": date_str, "content": body}).encode('utf-8')
    req = urllib.request.Request(
        f"{OBSIDIAN_URL}/api/v1/files/{date_str}.md",
        data=payload,
        headers={
            "Authorization": f"Bearer {OBSIDIAN_TOKEN}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            return resp.status, resp.read().decode('utf-8')[:200]
    except Exception as e:
        # 后备：直接写本地
        local_path.write_text(body, encoding='utf-8')
        return 500, f"API 失败({e})，已写本地: {local_path}"


def main():
    target = sys.argv[1] if len(sys.argv) > 1 else (datetime.now() - timedelta(days=1)).strftime("%Y-%m-%d")
    print(f"[digest] 日期: {target}")

    if not STATE_DB.exists():
        print(f"[digest] ERROR: {STATE_DB} not found")
        sys.exit(1)

    msgs = query_messages(STATE_DB, target)
    print(f"[digest] 查到 {len(msgs)} 条对话")

    if not msgs:
        print("[digest] 无对话，跳过")
        return

    status, body = write_obsidian(target, msgs)
    print(f"[digest] done — {status}: {body}")


if __name__ == "__main__":
    main()
