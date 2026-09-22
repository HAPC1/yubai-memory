# PIL 出图配方（无 numpy）

全部只用 `PIL`，在 Hermes venv 的 python 下跑。

## 渐变：小图逐像素 + 放大

全分辨率逐像素在纯 Python 里太慢，numpy 又不一定有。做法是在 128×128 的网格上算完再放大，BICUBIC 插值天然平滑：

```python
def radial(size, c, radius, inner, outer, power=1.0, n=128):
    im = Image.new("RGB", (n, n)); px = im.load()
    for j in range(n):
        for i in range(n):
            x, y = (i + .5) / n, (j + .5) / n
            d = math.hypot(x - c[0], y - c[1]) / radius
            t = min(1.0, d) ** power
            px[i, j] = lerp(inner, outer, t)
    return im.resize((size, size), Image.BICUBIC)
```

- `power < 1` → 衰减慢（大面积亮）；`power > 1.5` → 光晕收紧
- 灰度径向图（inner 255 / outer 低值）直接当暗角或明暗遮罩用
- `im.point(lambda v: int(v * f))` 用来整体压强度，比再算一遍便宜

## 混合：用哪个算子

| 想要的效果 | 调用 |
|---|---|
| 灯/光晕叠上去 | `ImageChops.screen(base, glow)` |
| 表面被灯照亮/压暗 | `ImageChops.multiply(base, shade)` |
| 投影（背景变暗） | `ImageChops.subtract(base, Image.merge("RGB", (m, m, m)))`，m 是模糊后的多边形灰度图 |
| 颗粒（均值 128 的噪声叠回中间灰） | `ImageChops.add(img, noise_rgb, scale=1.0, offset=-128)` |
| 只作用在主体区域内 | 把形状画进 RGBA 层的 alpha，再 `Image.alpha_composite` |

## 颗粒与胶片感

```python
noise = Image.effect_noise((S, S), 9).convert("RGB").filter(ImageFilter.GaussianBlur(0.6))
out = ImageChops.add(out, noise, scale=1.0, offset=-128)
```

- `effect_noise` 的 sigma 压在 **10 以内**并轻微模糊；16 以上在暗部会读成"数字噪点/静电"，放大图上尤其明显
- 颗粒放在最后一步、调色之后，才是胶片的顺序

## 暖调（拆通道）

```python
r, g, b = out.split()
out = Image.merge("RGB", (r.point(lambda v: min(255, int(v * 1.06))), g,
                          b.point(lambda v: int(v * 0.92))))
```

低饱和棕橙调 ≈ 抬 R 一点、压 B 一点，别动 G。

## 旋转摆放（自算四角）

```python
def quad(cx, cy, w, h, ang, dx=0, dy=0):
    a = math.radians(ang); pts = []
    for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        x, y = sx * w / 2, sy * h / 2
        pts.append((cx + x*math.cos(a) - y*math.sin(a) + dx,
                    cy + x*math.sin(a) + y*math.cos(a) + dy))
    return pts
```

同一个 `quad()` 复用三次：投影（dx/dy 偏移 + 高斯模糊）、主体填充、受光边高光（`draw.line` 描上沿，再轻微模糊）。

## 收尾顺序

背景渐变 → 灯晕(screen) → 投影(subtract) → 主体(multiply 明暗 + screen 暖光) → 表面噪声(multiply) → 边高光 → 降采样到目标尺寸 → 暗角(multiply) → 暖调 → 颗粒。
