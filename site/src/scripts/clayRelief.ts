/**
 * Teenage Engineering 风格 3D 素模白膜浮雕（White Clay Bas-Relief）程序化渲染器
 * 通过多尺度高斯模糊构造高度场 H(x, y) → 逐像素法线计算 N = normalize(-dH/dx, -dH/dy, 1)
 * → 左上棚拍主光 Lambert + Blinn-Phong 高光 + 右下柔和投影，生成真实石膏/哑光白塑浮雕质感。
 */

export interface ClayReliefOptions {
  size?: number;
  darkFace?: boolean;
  indexLabel?: string;
  glyphScale?: number;
}

export interface ClayReliefResult {
  diffuseCanvas: HTMLCanvasElement;
  bumpCanvas: HTMLCanvasElement;
}

const reliefCache = new Map<string, ClayReliefResult>();

function createBlurredAlpha(
  source: HTMLCanvasElement,
  size: number,
  blurPx: number,
  offsetX = 0,
  offsetY = 0
): Uint8ClampedArray {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.clearRect(0, 0, size, size);
  if (blurPx > 0) {
    ctx.filter = `blur(${blurPx}px)`;
  }
  ctx.drawImage(source, offsetX, offsetY);
  return ctx.getImageData(0, 0, size, size).data;
}

/**
 * 为任意 Emoji 生成 Teenage Engineering 风格 3D 白膜浮雕贴图（Diffuse + BumpMap）
 */
export function buildClayReliefTextures(
  emoji: string,
  options: ClayReliefOptions = {}
): ClayReliefResult {
  const size = options.size ?? 256;
  const darkFace = Boolean(options.darkFace);
  const indexLabel = options.indexLabel ?? '';
  const glyphScale = options.glyphScale ?? 0.58;
  const cacheKey = `${emoji}|${size}|${darkFace ? 'd' : 'l'}|${indexLabel}|${glyphScale}`;

  const cached = reliefCache.get(cacheKey);
  if (cached) return cached;

  // 1. 提取高对比剪影轮廓
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = size;
  maskCanvas.height = size;
  const mctx = maskCanvas.getContext('2d', { willReadFrequently: true })!;
  mctx.clearRect(0, 0, size, size);
  mctx.textAlign = 'center';
  mctx.textBaseline = 'middle';
  const fontPx = Math.round(size * glyphScale);
  mctx.font = `${fontPx}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  mctx.fillText(emoji, size * 0.5, size * 0.53);

  // 2. 多尺度模糊合成圆润饱满的 3D 浮雕高度场（大圆顶 + 中倒角 + 细边缘）
  const rawMask = createBlurredAlpha(maskCanvas, size, 0);
  const blurFine = createBlurredAlpha(maskCanvas, size, Math.max(1.5, size * 0.011));
  const blurMid = createBlurredAlpha(maskCanvas, size, Math.max(4, size * 0.028));
  const blurBroad = createBlurredAlpha(maskCanvas, size, Math.max(9, size * 0.062));

  // 右下柔和环境投影
  const castOff = Math.round(size * 0.042);
  const shadowData = createBlurredAlpha(maskCanvas, size, Math.max(6, size * 0.045), castOff, Math.round(castOff * 1.15));

  const total = size * size;
  const height = new Float32Array(total);
  const mask = new Float32Array(total);

  for (let i = 0; i < total; i++) {
    const aIdx = i * 4 + 3;
    const m = blurFine[aIdx] / 255;
    mask[i] = m;
    // 在轮廓内部叠加多层模糊高度，产生类似 Blender 挤出 + 倒角的鼓包立体感
    const hBroad = blurBroad[aIdx] / 255;
    const hMid = blurMid[aIdx] / 255;
    const hRaw = rawMask[aIdx] / 255;
    const combined = (hBroad * 0.52 + hMid * 0.34 + hRaw * 0.14) * Math.pow(m, 0.55);
    height[i] = combined;
  }

  // 3. 逐像素 3D 棚拍打光（左上主光 + 右上补光 + 镜面高光）
  const diffuseCanvas = document.createElement('canvas');
  diffuseCanvas.width = size;
  diffuseCanvas.height = size;
  const dctx = diffuseCanvas.getContext('2d')!;
  const outImg = dctx.createImageData(size, size);
  const out = outImg.data;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;
  const bumpImg = bctx.createImageData(size, size);
  const bump = bumpImg.data;

  // 左上棚拍主光向量（严格对齐 Teenage Engineering 参考图受光方向）
  const lx = -0.58;
  const ly = -0.66;
  const lz = 0.48;
  const lLen = Math.hypot(lx, ly, lz);
  const Lx = lx / lLen;
  const Ly = ly / lLen;
  const Lz = lz / lLen;

  // Blinn-Phong 半角向量（视线 V = (0, 0, 1)）
  const hx = Lx;
  const hy = Ly;
  const hz = Lz + 1;
  const hLen = Math.hypot(hx, hy, hz);
  const Hx = hx / hLen;
  const Hy = hy / hLen;
  const Hz = hz / hLen;

  const baseR = darkFace ? 36 : 234;
  const baseG = darkFace ? 39 : 236;
  const baseB = darkFace ? 46 : 239;
  const slopeStrength = size * 0.088;

  for (let y = 0; y < size; y++) {
    const ym1 = y > 0 ? y - 1 : 0;
    const yp1 = y < size - 1 ? y + 1 : size - 1;
    for (let x = 0; x < size; x++) {
      const xm1 = x > 0 ? x - 1 : 0;
      const xp1 = x < size - 1 ? x + 1 : size - 1;
      const idx = y * size + x;
      const p = idx * 4;

      // 输出 BumpMap 灰度
      const bv = Math.min(255, Math.round(height[idx] * 255));
      bump[p] = bv;
      bump[p + 1] = bv;
      bump[p + 2] = bv;
      bump[p + 3] = 255;

      // 计算表面法线
      const dX = (height[y * size + xp1] - height[y * size + xm1]) * slopeStrength;
      const dY = (height[yp1 * size + x] - height[ym1 * size + x]) * slopeStrength;
      const nx = -dX;
      const ny = -dY;
      const nz = 1;
      const nLen = Math.hypot(nx, ny, nz);
      const Nx = nx / nLen;
      const Ny = ny / nLen;
      const Nz = nz / nLen;

      const ndotl = Math.max(0, Nx * Lx + Ny * Ly + Nz * Lz);
      const ndoth = Math.max(0, Nx * Hx + Ny * Hy + Nz * Hz);
      const spec = Math.pow(ndoth, 18);

      const m = mask[idx];
      const shAlpha = (shadowData[p + 3] / 255) * (1 - m * 0.85);

      // 平面底板 + 右下柔和投影（略微加深投影对比，保证低亮度移动屏同样有雕塑感）
      const shadowMul = darkFace ? 1 - shAlpha * 0.48 : 1 - shAlpha * 0.29;
      let r = baseR * shadowMul;
      let g = baseG * shadowMul;
      let b = baseB * shadowMul;

      if (m > 0.01) {
        // 白膜本体受光：暗面冷灰 AO + 亮面陶瓷纯白 + 细微高光
        const shade = darkFace
          ? 0.6 + ndotl * 0.82 + spec * 0.28 + height[idx] * 0.22
          : 0.74 + ndotl * 0.32 + spec * 0.19 + height[idx] * 0.06;
        const clayR = Math.min(255, baseR * shade + (darkFace ? 16 : 6) * ndotl);
        const clayG = Math.min(255, baseG * shade + (darkFace ? 17 : 6) * ndotl);
        const clayB = Math.min(255, baseB * shade + (darkFace ? 20 : 7) * ndotl);

        r = r * (1 - m) + clayR * m;
        g = g * (1 - m) + clayG * m;
        b = b * (1 - m) + clayB * m;
      }

      out[p] = Math.max(0, Math.min(255, Math.round(r)));
      out[p + 1] = Math.max(0, Math.min(255, Math.round(g)));
      out[p + 2] = Math.max(0, Math.min(255, Math.round(b)));
      out[p + 3] = 255;
    }
  }

  dctx.putImageData(outImg, 0, 0);
  bctx.putImageData(bumpImg, 0, 0);

  // 右上角极简 Teenage Engineering 编号（如 1 / 2 / 3 / 02）
  if (indexLabel) {
    dctx.save();
    dctx.fillStyle = darkFace ? 'rgba(255,255,255,0.48)' : 'rgba(20,21,24,0.58)';
    dctx.font = `500 ${Math.round(size * 0.072)}px "Space Mono", ui-monospace, monospace`;
    dctx.textAlign = 'right';
    dctx.textBaseline = 'top';
    dctx.fillText(indexLabel, size - Math.round(size * 0.068), Math.round(size * 0.055));
    dctx.restore();
  }

  const result = { diffuseCanvas, bumpCanvas };
  reliefCache.set(cacheKey, result);
  return result;
}

/**
 * 将程序化 3D 白膜浮雕直接绘制到页面上的 <canvas data-clay-relief> 元素
 */
export function paintClayReliefCanvas(
  canvas: HTMLCanvasElement,
  emoji: string,
  options: ClayReliefOptions = {}
) {
  const size = options.size ?? 200;
  if (canvas.width !== size || canvas.height !== size) {
    canvas.width = size;
    canvas.height = size;
  }
  const { diffuseCanvas } = buildClayReliefTextures(emoji, { ...options, size });
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, size, size);
  ctx.drawImage(diffuseCanvas, 0, 0, size, size);
}
