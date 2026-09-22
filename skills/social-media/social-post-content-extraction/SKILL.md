---
name: social-post-content-extraction
description: "Use when a social post's text won't come out of the page."
version: 1.0.0
author: 余白
license: MIT
platforms: [linux, macos]
metadata:
  hermes:
    tags: [social-media, scraping, ocr, mcp, xiaohongshu]
    related_skills: [xiaohongshu-mcp, blocked-page-recovery]
---

# Social post content extraction

Image-first platforms (小红书 / Instagram / 微博 style) hide the payload twice:
the HTML is a JS shell behind a login wall, and the actual text is baked into
the post's images. `web_extract` on such a URL returns a navigation husk. The
usable path is **first-party client → JSON → images → OCR**.

Run it before telling the user anything is unreadable. "The page won't open"
and "the content is unavailable" are different claims, and answering the
first as if it were the second is the mistake this skill exists to prevent.

## Procedure

1. **Find the first-party client on this machine.** An MCP server, a CLI, or
   an SDK with saved cookies. Platforms serve full JSON to their own client
   with no extra auth — cheaper and more reliable than any scraping route.
   On this profile 小红书 is covered by the local xiaohongshu MCP; see the
   `xiaohongshu-mcp` skill for its endpoint and invocation quirks.
2. **List, then pick.** Call the search/list tool, scan titles, keep the
   `id` + `token` pair for each candidate. Do not open a dozen results.
3. **Fetch detail for the few that matter.** The description field (`desc`)
   often already contains the whole point of the post — read it fully before
   assuming you need the images.
4. **Harvest images only if the text is thin.** Pull image URLs out of the
   JSON (小红书: `note.imageList[].urlDefault`; prefer the `!nd_dft` variant
   over `!nd_prv` — the previews are compressed to mush).
5. **Download all images in one batch, then OCR them one by one.**

   ```bash
   curl -sL -o /tmp/p1.webp "https://cdn.example.com/..." -H "Referer: https://www.xiaohongshu.com/" -H "User-Agent: Mozilla/5.0"
   ```

   ```
   vision_analyze(image_url='/tmp/p1.webp',
     question='把这张图里的所有文字完整、逐字识别出来，不要总结、不要解释，保留原有分段和符号。')
   ```

   The verbatim phrasing matters — a summarize-first question returns a
   description of the image instead of the payload text.
6. **Report what you actually read**, and name what you could not get.

## Pitfalls

- **Swap `http://` → `https://` on CDN image URLs before curling.** The CDN
  URLs arrive as plain HTTP; handing one to a download command trips the
  terminal security scanner, which parks it as `pending_approval` and stalls
  the whole run. The identical path over https fetches fine.
- **Keep the real image extension.** These CDNs serve WebP. Saving the bytes
  as `.jpg` makes downstream image tooling misjudge the format; run `file` on
  the download and rename to `.webp` when needed.
- **Batch the downloads, serialize the OCR.** One curl per image in a loop is
  fine; one tool round-trip per image is not.
- **Skip the cover image as a content source.** Covers are memes or promo art
  far more often than they are text.
- **Do not read the comment list into context.** On share-heavy posts it is
  hundreds of copies of "谢谢老师". Take `desc` + `imageList` and stop.
- **Attachments are not retrievable.** Creators commonly ship the actual
  artifact (world book, template, preset) as a downloadable attachment; the
  API exposes only the description and demo screenshots. Say the file has to
  be fetched in the app by the user — never present the promo blurb as the
  content.
- **Demo screenshots are comparisons, not rules.** Before/after images show
  effect, not the entry text. Summarizing "how it works" from them invents
  the contents.

## Related

- `xiaohongshu-mcp` — the local MCP server's endpoints, cold-start retry, and
  login state (user-owned; read it, don't rewrite it).
- `blocked-page-recovery` (bundled) — archives, Jina Reader, and the general
  blocked-fetch ladder for when no first-party client exists.
