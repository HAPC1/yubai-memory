---
name: token-gated-content-recovery
description: "Use when a share URL fails for a missing access token."
version: 1.0.0
author: 余白
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [web, token, share-link, blocked-content, recovery]
---

# 缺 token 的受保护链接（token-gated-content-recovery）

用户贴来一条分享链接、正文拿不到——原因既不是墙也不是限流，而是这条链接少了**随内容一起下发的访问令牌**。这类条目按设计只能通过带 token 的 URL 访问，token 按「条目 × 来源」生成，算不出来、也借不到别人的。

## 症状识别（先分类，别乱试）

- 规范链接（`/explore/<id>`、`/item/<id>`、裸 CDN 地址）请求后 302 到 `/404?…error_code=xxxxx`、"内容暂时无法浏览"。**curl、web_extract、已登录浏览器导航过去，结果完全一样**。
- 带空 token 调站点 API，直接回 "缺少 token / missing token" 之类。
- 对上号就停手：重试、换 UA、上浏览器、翻 Wayback 都是浪费——受保护内容本来就没被抓取过。

## 流程

1. **在本机翻已落盘的列表 payload**。搜索/首页/消息类接口的返回里，token 和条目 id 是并排放在同一条记录里的，而这些响应经常还留在磁盘上：

   ```
   grep -rl "<item_id>" /tmp ~/.hermes/profiles/<profile>/state.db*
   ```

   或直接跑 `scripts/find_local_token.py <item_id>`（同一逻辑固化成脚本：命中文件后在 id 附近抠 token 形状的串）。

   最高产的两处：早先 `-o /tmp/*.json` 落下的列表响应，以及会话库 `state.db`（连同 `state.db-wal`，历史对话里就存着那次查询的原文）。

2. 拿到 token 再调站点自己的详情接口。小红书那条链路的细节在 `xiaohongshu-mcp` skill：`get_feed_detail` 要 `feed_id` + `xsec_token`，返回体是 JSON 字符串，正文在 `data.note.desc`、标题 `data.note.title`、图在 `data.note.imageList`、评论在 `data.comments.list[].subComments`。

3. 本地确实翻不到，**才**回头找用户要一份从 App 分享出来的链接——App 分享 URL 带 token，桌面端复制地址栏经常掉参数。要链接，不要用户截长图。

4. 要**批量**抓一批小红书笔记、并把链接交给用户自己打开时，流程与交付格式见 `references/xiaohongshu-note-pipeline.md`。

## 坑

- **登录态换不来 token**。CDP 直连一个已登录的浏览器能拿到渲染结果，但对缺 token 的条目同样是 404。别把调用花在这条路上。
- 大 JSON 别打屏：解析一律「落盘脚本 + `read_file` 分页」（见 `unattended-session-execution`）。
- **token 的两个用途别混**：自己取数时它只是凭据；但用户要「能打开的链接」时，必须把 token 串进 URL 一起给（`?xsec_token=<token>&xsec_source=…`，`=` 编码成 `%3D`）——不带 token 的规范链接在浏览器里必定 404。进聊天正文的只有这条完整链接，不要把 token 再单独抄一遍当说明。
- token 数小时级过期，隔太久、或用户反馈链接打不开时，回本地列表 payload / 已落盘的详情 JSON 重新捞一份。
