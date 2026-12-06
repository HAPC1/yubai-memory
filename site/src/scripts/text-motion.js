/**
 * YUBAI. 全局文字微动效控制器
 * - 导航 & 核心按钮机械滚轮文字置换（Rolling Text Swap）
 * - 漫画拟声词 SFX 撞击弹跳 + 旁白热梗词荧光笔横扫高亮
 * - 简历 KPI 等宽数字滚表（Tabular Counter）
 * - 简历英文眉标 260ms 终端解码（Text Scramble）+ 大标题遮罩揭幕
 */

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE_POINTER = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const HIGHLIGHT_TERMS = [
  '13:14',
  '14:30',
  '76 分钟',
  'I’m cooked',
  'We are SO cooked',
  'We are SO back',
  'Any% 速通',
  'Lock In',
  'let’s cook',
  '硬控一秒',
  '已读不回',
  '松弛感',
];

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#·';

/* 1. 机械滚轮文字置换（仅增强单行纯文本链接与按钮） */
function setupRollingText() {
  if (REDUCED || !FINE_POINTER) return;
  const targets = document.querySelectorAll(
    '.nav-links a, .hero-cta-group .cta > span:not(.cta-dots), .rc-chip-btn .rc-mag-inner, .rc-back .rc-mag-inner'
  );

  targets.forEach((el) => {
    if (el.dataset.rtBound) return;
    const raw = (el.textContent || '').trim();
    if (!raw || el.children.length > 0) return;
    el.dataset.rtBound = '1';

    const host = el.closest('a, button') || el;
    host.classList.add('rt-host');

    const slot = document.createElement('span');
    slot.className = 'rt-slot';

    const primary = document.createElement('span');
    primary.className = 'rt-line';
    primary.textContent = raw;

    const clone = document.createElement('span');
    clone.className = 'rt-line rt-line--clone';
    clone.setAttribute('aria-hidden', 'true');
    clone.textContent = raw;

    slot.append(primary, clone);
    el.textContent = '';
    el.appendChild(slot);
  });
}

/* 2. 漫画拟声词 SFX 弹性撞击 + 旁白热梗荧光笔横扫 */
function setupComicTextEffects() {
  const sfxEls = [...document.querySelectorAll('[data-sfx], .panel-sfx')];
  if (sfxEls.length > 0 && !REDUCED) {
    const sfxIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-sfx-in');
          sfxIo.unobserve(entry.target);
        });
      },
      { threshold: 0.2 }
    );

    sfxEls.forEach((el) => {
      el.classList.add('tx-sfx-ready');
      if (el.className.includes('alert') || /!!|CRASH|SNAP/i.test(el.textContent || '')) {
        el.classList.add('is-sfx-alert');
      }
      sfxIo.observe(el);
    });
  }

  // 旁白胶囊热梗关键词自动包 <mark class="tx-hl"> 并随滚动横扫高亮
  const escaped = HIGHLIGHT_TERMS.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const hlRegex = new RegExp(`(${escaped.join('|')})`, 'g');
  const pillTexts = [...document.querySelectorAll('.np-text, .narrative-pill p, .sheet-caption-bar span')];

  if (pillTexts.length > 0) {
    const hlIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-hl-in');
          hlIo.unobserve(entry.target);
        });
      },
      { threshold: 0.35 }
    );

    pillTexts.forEach((el) => {
      if (el.children.length > 0 || el.dataset.hlBound) return;
      const text = el.textContent || '';
      if (!hlRegex.test(text)) return;
      hlRegex.lastIndex = 0;
      el.dataset.hlBound = '1';
      el.innerHTML = text.replace(hlRegex, '<mark class="tx-hl">$1</mark>');
      if (REDUCED) {
        el.classList.add('is-hl-in');
      } else {
        hlIo.observe(el);
      }
    });
  }
}

/* 3. 简历 KPI 等宽数字滚表（支持 window 与 RecruiterOverlay 内嵌双滚动容器） */
function animateCounter(el) {
  const original = (el.textContent || '').trim();
  const match = original.match(/^([+-]?)(\d+(?:\.\d+)?)(.*)$/);
  if (!match) return;

  const [, prefix, numStr, suffix] = match;
  const target = parseFloat(numStr);
  const decimals = (numStr.split('.')[1] || '').length;
  const duration = 680;
  const start = performance.now();

  function tick(now) {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    const val = (target * eased).toFixed(decimals);
    el.textContent = `${prefix}${val}${suffix}`;
    if (p < 1) {
      requestAnimationFrame(tick);
    } else {
      el.textContent = original;
    }
  }
  requestAnimationFrame(tick);
}

/* 4. 英文 Mono 眉标 260ms 终端字符解码 */
function runScramble(el) {
  const target = el.dataset.scrambleText || (el.textContent || '').trim();
  if (!target) return;
  el.dataset.scrambleText = target;

  const duration = 280;
  const start = performance.now();

  function frame(now) {
    const p = Math.min(1, (now - start) / duration);
    const resolved = Math.floor(p * target.length);
    let out = '';
    for (let i = 0; i < target.length; i++) {
      const ch = target[i];
      if (i < resolved || ch === ' ' || ch === '·' || ch === '/') {
        out += ch;
      } else {
        out += SCRAMBLE_CHARS[(Math.floor(now / 32) + i * 7) % SCRAMBLE_CHARS.length];
      }
    }
    el.textContent = out;
    if (p < 1) {
      requestAnimationFrame(frame);
    } else {
      el.textContent = target;
    }
  }
  requestAnimationFrame(frame);
}

function setupRecruiterTextMotion() {
  if (REDUCED) return;

  const recruiterRoot = document.querySelector('[data-recruiter]');
  const overlayScroll = recruiterRoot?.querySelector('[data-recruiter-scroll]');
  const isStandalone = Boolean(recruiterRoot?.classList.contains('is-standalone'));
  const rootEl = !isStandalone && overlayScroll ? overlayScroll : null;

  const observeWith = (els, cb, threshold = 0.25) => {
    if (els.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          cb(entry.target);
          io.unobserve(entry.target);
        });
      },
      { root: rootEl, threshold }
    );
    els.forEach((el) => io.observe(el));
  };

  // KPI 数字滚表
  const counters = [...document.querySelectorAll('.cj-do-metrics strong, [data-count-up]')];
  observeWith(counters, (el) => animateCounter(el), 0.35);

  // 英文眉标终端解码
  const kickers = [
    ...document.querySelectorAll(
      '.cj-zone-mono, .cj-bridge-tag, .bridge-kicker, .cl-kicker, [data-scramble]'
    ),
  ];
  observeWith(kickers, (el) => runScramble(el), 0.3);

  // 章节大标题行遮罩揭幕
  const headings = [
    ...document.querySelectorAll('.cj-do-title, .bridge-heading, .cl-title, .p01-title'),
  ];
  headings.forEach((el) => el.classList.add('tx-reveal-ready'));
  observeWith(headings, (el) => el.classList.add('is-revealed'), 0.2);
}

export function initTextMotion() {
  if (window.__YUBAI_TEXT_MOTION_READY__) return;
  window.__YUBAI_TEXT_MOTION_READY__ = true;

  setupRollingText();
  setupComicTextEffects();
  setupRecruiterTextMotion();
}

initTextMotion();
