#!/usr/bin/env python3
"""一张可复用的成品图：台灯下的一页空白纸。

跑法（Hermes venv 的 python，有 PIL 没 numpy）：
    /home/ubuntu/.hermes/hermes-agent/venv/bin/python3 blank_page_avatar.py [输出目录]
输出：yubai_avatar.png (1024) + yubai_avatar_512.png（头像用）。
改顶部常量即可换成别的尺寸/色调；只依赖 PIL。
"""
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageChops

S = 1024                 # 成品边长
W = S * 2                # 绘制层超采样
OUTDIR = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.cwd()


def lerp(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


def radial(size, c, radius, inner, outer, power=1.0, n=128):
    """小图逐像素算渐变，再 BICUBIC 放大（无 numpy）。"""
    im = Image.new("RGB", (n, n))
    px = im.load()
    for j in range(n):
        for i in range(n):
            x, y = (i + 0.5) / n, (j + 0.5) / n
            d = math.hypot(x - c[0], y - c[1]) / radius
            t = min(1.0, d) ** power
            px[i, j] = lerp(inner, outer, t)
    return im.resize((size, size), Image.BICUBIC)


def scale(im, f):
    return im.point(lambda v: max(0, min(255, int(v * f))))


def quad(cx, cy, w, h, ang, dx=0, dy=0):
    a = math.radians(ang)
    pts = []
    for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        x, y = sx * w / 2, sy * h / 2
        pts.append((cx + x * math.cos(a) - y * math.sin(a) + dx,
                    cy + x * math.sin(a) + y * math.cos(a) + dy))
    return pts


# ---------- 房间：暗棕背景 ----------
img = radial(W, (0.42, 0.34), 0.98, (58, 43, 34), (14, 11, 9), power=0.85).convert("RGBA")

# ---------- 台灯的光晕（screen ＝ 加光） ----------
glow = scale(radial(W, (0.38, 0.30), 0.62, (255, 208, 150), (0, 0, 0), power=2.3), 0.40)
img = Image.alpha_composite(img, glow.convert("RGBA")).convert("RGB").convert("RGBA")

art = img.convert("RGB")

# ---------- 纸：投影 ----------
pw, ph, cx, cy, ang = W * 0.60, W * 0.40, W * 0.52, W * 0.60, -5.5
shadow = Image.new("L", (W, W), 0)
ImageDraw.Draw(shadow).polygon(quad(cx, cy, pw, ph, ang, 24, 36), fill=115)
shadow = shadow.filter(ImageFilter.GaussianBlur(40))
art = ImageChops.subtract(art, Image.merge("RGB", (shadow, shadow, shadow)))

# ---------- 纸：底色 + 被灯照到的明暗 ----------
paper = Image.new("RGB", (W, W), (238, 229, 212))
shade = radial(W, (0.40, 0.34), 1.15, (255, 255, 255), (150, 146, 142), power=1.25)
paper = ImageChops.multiply(paper, shade)
warm = scale(radial(W, (0.40, 0.32), 0.70, (255, 226, 190), (0, 0, 0), power=1.9), 0.30)
paper = ImageChops.screen(paper, warm)

mask = Image.new("L", (W, W), 0)
ImageDraw.Draw(mask).polygon(quad(cx, cy, pw, ph, ang), fill=255)

# 纸的纤维
fib = Image.effect_noise((W, W), 10).point(lambda v: 246 + (v // 12))
paper = ImageChops.multiply(paper, fib.convert("RGB"))

paper_layer = paper.convert("RGBA")
paper_layer.putalpha(mask)
art = Image.alpha_composite(art.convert("RGBA"), paper_layer)

# ---------- 纸上沿的一条受光高光 ----------
hl = Image.new("RGBA", (W, W), (0, 0, 0, 0))
hd = ImageDraw.Draw(hl)
p = quad(cx, cy, pw, ph, ang)
hd.line([p[0], p[1]], fill=(255, 228, 190, 80), width=5)
hd.line([p[0], p[3]], fill=(255, 220, 178, 36), width=3)
hl = hl.filter(ImageFilter.GaussianBlur(1.6))
art = Image.alpha_composite(art, hl)

out = art.convert("RGB").resize((S, S), Image.LANCZOS)

# ---------- 暗角 ----------
vig = radial(S, (0.5, 0.5), 1.20, (255, 255, 255), (124, 119, 114), power=0.9)
out = ImageChops.multiply(out, vig)

# ---------- 暖调 + 胶片颗粒 ----------
r, g, b = out.split()
out = Image.merge("RGB", (r.point(lambda v: min(255, int(v * 1.06))), g,
                          b.point(lambda v: int(v * 0.92))))
noise = Image.effect_noise((S, S), 9).convert("RGB").filter(ImageFilter.GaussianBlur(0.6))
out = ImageChops.add(out, noise, scale=1.0, offset=-128)

full = OUTDIR / "yubai_avatar.png"
small = OUTDIR / "yubai_avatar_512.png"
out.save(full)
out.resize((512, 512), Image.LANCZOS).save(small)
print("ok", full, small)
