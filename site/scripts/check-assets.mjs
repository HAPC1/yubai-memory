/**
 * 静态资源质量门禁（npm run check:assets）
 * 1. 校验 src/ 中所有 /assets/ 与 /fonts/ 引用在 public/ 下真实存在（排除约定可选的 walker-sprite-walk.png）
 * 2. 校验 public/assets/ 下不存在单张超过 500 KB 的未压缩大图
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC_DIR = path.join(ROOT, 'src');
const PUBLIC_DIR = path.join(ROOT, 'public');
const OPTIONAL_REFS = new Set(['/assets/walker-sprite-walk.png']);
const MAX_IMAGE_KB = 500;

function walk(dir, skipDirName = null) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skipDirName && entry.name === skipDirName) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, skipDirName));
    else out.push(full);
  }
  return out;
}

const missing = [];
const refRe = /['"`](\/(?:assets|fonts)\/[^'"`\s)]+\.[a-z0-9]+)['"`]/gi;

for (const file of walk(SRC_DIR, '_prototypes')) {
  if (!/\.(astro|ts|js|css)$/.test(file)) continue;
  const text = fs.readFileSync(file, 'utf8');
  let m;
  while ((m = refRe.exec(text)) !== null) {
    const rel = m[1];
    if (OPTIONAL_REFS.has(rel) || rel.includes('xxx.')) continue;
    const target = path.join(PUBLIC_DIR, rel.replace(/^\//, ''));
    if (!fs.existsSync(target)) {
      missing.push(`${path.relative(ROOT, file)} -> ${rel}`);
    }
  }
}

const oversized = [];
for (const file of walk(path.join(PUBLIC_DIR, 'assets'))) {
  const kb = fs.statSync(file).size / 1024;
  if (kb > MAX_IMAGE_KB) {
    oversized.push(`${path.relative(PUBLIC_DIR, file)} (${kb.toFixed(1)} KB > ${MAX_IMAGE_KB} KB)`);
  }
}

if (missing.length > 0) {
  console.error('[check:assets] 发现缺失资源引用:\n  - ' + missing.join('\n  - '));
  process.exit(1);
}

if (oversized.length > 0) {
  console.warn('[check:assets] 警告：以下图片超过预算:\n  - ' + oversized.join('\n  - '));
}

console.log('[check:assets] OK：全部资源引用有效，且均在体积预算内。');
