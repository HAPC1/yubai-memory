"""Rebuild chill-round-subset.woff2 so it covers existing glyphs + every CJK char used in site/src."""
import os, re, glob
from fontTools import subset
from fontTools.ttLib import TTFont

SRC_FONT = r"D:\yubai-memory\assets\fonts-src\chill\ChillRoundF_v3.200\ChillRoundFRegular.ttf"
OUT = r"D:\yubai-memory\site\public\fonts\zh\chill-round-subset.woff2"
SITE_SRC = r"D:\yubai-memory\site\src"

old = TTFont(OUT)
chars = set(chr(c) for c in old.getBestCmap().keys())
old.close()

for path in glob.glob(os.path.join(SITE_SRC, "**", "*.*"), recursive=True):
    if path.endswith((".astro", ".ts", ".js", ".md", ".css")):
        with open(path, encoding="utf-8") as f:
            chars |= set(f.read())

# Basic Latin + common CJK punctuation always included
chars |= set(chr(c) for c in range(0x20, 0x7F))
chars |= set("·—–…“”‘’「」『』《》【】、。，；：？！（）［］%／")
keep = {c for c in chars if c.isprintable() and c not in "\r\n\t"}

src = TTFont(SRC_FONT)
cmap = src.getBestCmap()
missing = sorted(c for c in keep if ord(c) >= 0x2E80 and ord(c) not in cmap)
print("Missing in source font:", "".join(missing) or "none")

opts = subset.Options()
opts.flavor = "woff2"
opts.layout_features = ["*"]
opts.name_IDs = ["*"]
opts.name_languages = ["*"]
opts.notdef_outline = True
opts.hinting = False
s = subset.Subsetter(opts)
s.populate(unicodes=[ord(c) for c in keep if ord(c) in cmap])
s.subset(src)
src.flavor = "woff2"
src.save(OUT)

cjk = [c for c in keep if 0x4E00 <= ord(c) <= 0x9FFF]
print(f"CJK glyphs: {len(cjk)}, size: {os.path.getsize(OUT)/1024:.1f} KB")
