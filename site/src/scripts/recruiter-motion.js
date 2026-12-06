// Mode 2 (RECRUITER) 统一动效模块
// 定稿参数：磁吸 0.40（内层 0.45x 视差 + elastic.out(1, 0.35)）、0.4s 1px 琥珀细线擦除、Bento 0.04s 错落显影

import gsap from 'gsap';

const isTouch = () => window.matchMedia('(hover: none), (pointer: coarse)').matches;
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initReadingProgress(selector = '#m2Progress') {
  const bar = document.querySelector(selector);
  if (!bar) return;
  const update = () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? (window.scrollY / h) * 100 : 0;
    bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

export function initBentoEntrance(selector = '[data-bento-cell]') {
  const cells = document.querySelectorAll(selector);
  if (!cells.length || prefersReducedMotion()) return;
  gsap.fromTo(
    cells,
    { opacity: 0, y: 12 },
    {
      opacity: 1,
      y: 0,
      duration: 0.42,
      stagger: 0.04,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
    }
  );
}

export function initMagnetic(defaultStrength = 0.4) {
  if (isTouch() || prefersReducedMotion()) return;
  document.querySelectorAll('.magnetic').forEach((el) => {
    const inner = el.querySelector('.mag-inner');
    const custom = parseFloat(el.dataset.strength || '');
    const strength = Number.isNaN(custom) ? defaultStrength : custom;

    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
      gsap.to(el, { x: dx, y: dy, duration: 0.3, ease: 'power3.out', overwrite: 'auto' });
      if (inner) {
        gsap.to(inner, { x: dx * 0.45, y: dy * 0.45, duration: 0.3, ease: 'power3.out', overwrite: 'auto' });
      }
    });

    el.addEventListener('mouseleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.65, ease: 'elastic.out(1, 0.35)', overwrite: 'auto' });
      if (inner) {
        gsap.to(inner, { x: 0, y: 0, duration: 0.65, ease: 'elastic.out(1, 0.35)', overwrite: 'auto' });
      }
    });
  });
}

export function initLiquidButtons() {
  if (prefersReducedMotion()) return;
  document.querySelectorAll('.liquid-btn').forEach((btn) => {
    const fill = btn.querySelector('.liquid-fill');
    if (!fill) return;
    btn.addEventListener('mouseenter', (e) => {
      btn.classList.add('is-hovered');
      const r = btn.getBoundingClientRect();
      const bias = r.width > 0 ? ((e.clientX - r.left) / r.width - 0.5) * 18 : 0;
      gsap.killTweensOf(fill);
      gsap.fromTo(
        fill,
        { top: '108%', x: bias, rotation: bias * 0.45, scaleX: 0.94 },
        { top: '-58%', x: 0, rotation: 0, scaleX: 1.04, duration: 0.98, ease: 'power2.inOut' }
      );
    });
    btn.addEventListener('mouseleave', () => {
      btn.classList.remove('is-hovered');
      gsap.killTweensOf(fill);
      gsap.to(fill, { top: '-245%', rotation: -8, scaleX: 0.96, duration: 0.82, ease: 'power2.inOut' });
    });
  });
}

let wiping = false;
export function runAmberCurtainWipe(label, onMid, duration = 0.4) {
  const curtain = document.getElementById('m2Curtain');
  const labelEl = document.getElementById('m2CurtainText');
  if (!curtain || wiping || prefersReducedMotion()) {
    onMid?.();
    return;
  }
  wiping = true;
  if (labelEl) labelEl.textContent = label;

  const tl = gsap.timeline({
    onComplete: () => {
      wiping = false;
    },
  });
  tl.set(curtain, { yPercent: 105 })
    .to(curtain, { yPercent: 0, duration: duration * 0.52, ease: 'power3.inOut' })
    .add(() => onMid?.())
    .to(curtain, { yPercent: -105, duration: duration * 0.48, ease: 'power3.inOut', delay: 0.06 });
}

export function playSignatureDraw(selectors = ['#m2Sig1', '#m2Sig2', '#m2Sig3']) {
  const paths = selectors.map((s) => document.querySelector(s)).filter(Boolean);
  if (!paths.length || prefersReducedMotion()) return;
  const tl = gsap.timeline();
  paths.forEach((p, idx) => {
    const len = p.getTotalLength();
    gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    tl.to(
      p,
      { strokeDashoffset: 0, duration: idx === 1 ? 0.55 : 0.24, ease: 'power2.out' },
      idx === 0 ? 0.25 : '-=0.04'
    );
  });
}

export function showToast(msg) {
  const toast = document.getElementById('m2Toast');
  if (!toast) return;
  toast.textContent = msg;
  gsap.killTweensOf(toast);
  gsap.fromTo(
    toast,
    { opacity: 0, y: 12 },
    {
      opacity: 1,
      y: 0,
      duration: 0.24,
      ease: 'power2.out',
      onComplete: () => {
        gsap.to(toast, { opacity: 0, y: 8, duration: 0.28, delay: 1.6, ease: 'power2.in' });
      },
    }
  );
}
