/**
 * 字体子集新鲜度检查（prebuild / npm run check:fonts）
 * - 检测 site/src 中所有用到的汉字，若检测到子集文件比最新文案更旧则给出清晰提示
 * - 如需重新生成子集：运行 `npm run subset:fonts`
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC_DIR = path.join(ROOT, 'src');
const SUBSET_PATH = path.join(ROOT, 'public/fonts/zh/chill-round-subset.woff2');

if (!fs.existsSync(SUBSET_PATH)) {
  console.warn('[check:fonts] 警告：未找到 public/fonts/zh/chill-round-subset.woff2');
  process.exit(0);
}

const subsetMtime = fs.statSync(SUBSET_PATH).mtimeMs;
const newerFiles = [];
const cjkChars = new Set();

function scan(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '_prototypes') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scan(full);
    } else if (/\.(astro|ts|js|css|md)$/.test(entry.name)) {
      const stat = fs.statSync(full);
      const text = fs.readFileSync(full, 'utf8');
      let hasCjk = false;
      for (const ch of text) {
        const cp = ch.codePointAt(0);
        if (cp >= 0x4e00 && cp <= 0x9fff) {
          cjkChars.add(ch);
          hasCjk = true;
        }
      }
      if (hasCjk && stat.mtimeMs > subsetMtime) {
        newerFiles.push(path.relative(ROOT, full));
      }
    }
  }
}

scan(SRC_DIR);

if (newerFiles.length > 0) {
  console.log(
    `[check:fonts] 提示：检测到 ${newerFiles.length} 个含中文文案的源文件晚于 chill-round-subset.woff2 更新（当前全站共 ${cjkChars.size} 个去重汉字）。如新增了生僻字，请运行 \`npm run subset:fonts\` 重新子集化。`
  );
} else {
  console.log(`[check:fonts] OK：中文字体子集为最新（共 ${cjkChars.size} 个去重汉字）。`);
}
