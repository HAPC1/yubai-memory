import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Draggable } from 'gsap/Draggable';

gsap.registerPlugin(ScrollTrigger, Draggable);

const root = document.documentElement;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = window.matchMedia('(pointer: fine) and (min-width: 768px)');

const hero = document.querySelector('[data-hero]');
const dragBounds = hero?.querySelector('[data-drag-bounds]');
const nav = document.querySelector('[data-nav]');
const toggle = document.querySelector('[data-mode-toggle]');
const overlay = document.querySelector('[data-recruiter]');
const overlayScroll = overlay?.querySelector('[data-recruiter-scroll]');
const titleScroll = hero?.querySelector('[data-title-scroll]');
const title = hero?.querySelector('.hero-title');
const cta = hero?.querySelector('[data-cta]');
const popover = hero?.querySelector('[data-egg-popover]');
const slots = [...(hero?.querySelectorAll('[data-sticker-slot]') ?? [])];
const nextSection = document.getElementById('next');

const smoothScrollTo = (el) => {
  if (!el) return;
  el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
};

/* ---------------------------------------------------------
   1. 首屏入场（<= 1.0s）
   --------------------------------------------------------- */
function playIntro() {
  if (reduced) {
    root.classList.remove('anim-pending');
    return;
  }
  const pops = slots.map((s) => s.querySelector('[data-sticker-pop]'));
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from(nav, { y: -12, opacity: 0, duration: 0.36 }, 0)
    .from(title, { y: 24, opacity: 0, duration: 0.52 }, 0.1)
    .from(pops, { scale: 0.62, opacity: 0, duration: 0.38, ease: 'back.out(1.6)', stagger: 0.06 }, 0.32)
    .from(cta, { y: 8, opacity: 0, duration: 0.28 }, 0.64)
    .add(() => gsap.set([nav, title, ...pops, cta], { clearProps: 'transform' }));
  root.classList.remove('anim-pending');
}

/* ---------------------------------------------------------
   2. 桌面端五层 2.5D 微视差（匹配 z-10 / z-15 / z-20 / z-25 / z-30 景深）
   --------------------------------------------------------- */
let dragging = false;

function setupParallax() {
  if (reduced || !hero) return;
  const amps = {
    bg: 4,
    'stickers-back': 6,
    title: 8,
    'stickers-mid': 10,
    fg: 6,
  };
  const movers = Object.entries(amps)
    .map(([key, amp]) => {
      const el = hero.querySelector(`[data-layer="${key}"]`);
      if (!el) return null;
      return {
        amp,
        x: gsap.quickTo(el, 'x', { duration: 0.7, ease: 'power3' }),
        y: gsap.quickTo(el, 'y', { duration: 0.7, ease: 'power3' }),
      };
    })
    .filter(Boolean);

  const reset = () => movers.forEach((m) => (m.x(0), m.y(0)));

  hero.addEventListener('pointermove', (e) => {
    if (!fine.matches || dragging || e.pointerType !== 'mouse') return;
    const r = hero.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    movers.forEach((m) => {
      m.x(-nx * m.amp);
      m.y(-ny * m.amp);
    });
  });
  hero.addEventListener('pointerleave', reset);
  fine.addEventListener('change', reset);
}

/* ---------------------------------------------------------
   3. 分层贴纸：错峰呼吸 + 独立 z-40 彩蛋气泡 + 自由拖拽柔和落定
      （内层 Draggable 位移，外层 slot 负责 ScrollTrigger 离场互不冲突）
   --------------------------------------------------------- */
let activeEggSlot = null;
let eggTimer = null;

function closeEgg() {
  if (activeEggSlot) {
    activeEggSlot.classList.remove('is-egg-open');
    activeEggSlot.querySelector('[data-sticker-btn]')?.setAttribute('aria-expanded', 'false');
    activeEggSlot = null;
  }
  clearTimeout(eggTimer);
  if (popover) {
    popover.classList.remove('is-open');
    popover.hidden = true;
  }
}

function positionPopover(slot) {
  if (!popover || !hero) return;
  const btn = slot.querySelector('[data-sticker-btn]');
  if (!btn) return;
  const hr = hero.getBoundingClientRect();
  const br = btn.getBoundingClientRect();
  const side = slot.dataset.eggSide || 'right';

  popover.hidden = false;
  const pw = popover.offsetWidth;
  const ph = popover.offsetHeight;
  const pad = 16;
  const gap = 14;
  const topSafe = 72;

  let left;
  let top;
  if (!fine.matches) {
    // 移动端：居中落在贴纸下方（若底部空间不足则放上方）
    left = br.left - hr.left + br.width / 2 - pw / 2;
    top = br.bottom - hr.top + 12;
    if (top + ph > hr.height - pad) top = br.top - hr.top - ph - 12;
  } else {
    // 桌面端：优先按偏好侧弹出，若越界则自动翻到另一侧
    const rightX = br.right - hr.left + gap;
    const leftX = br.left - hr.left - pw - gap;
    if (side === 'left') {
      left = leftX >= pad ? leftX : rightX;
    } else {
      left = rightX + pw <= hr.width - pad ? rightX : leftX;
    }
    top = br.top - hr.top + br.height / 2 - ph / 2;
  }

  left = Math.max(pad, Math.min(left, hr.width - pw - pad));
  top = Math.max(topSafe, Math.min(top, hr.height - ph - pad));
  popover.style.left = `${Math.round(left)}px`;
  popover.style.top = `${Math.round(top)}px`;
}

function openEgg(slot) {
  const wasSame = activeEggSlot === slot;
  closeEgg();
  if (wasSame) return;

  const btn = slot.querySelector('[data-sticker-btn]');
  const text = slot.dataset.eggText || '';
  if (!text || !popover) return;

  activeEggSlot = slot;
  slot.classList.add('is-egg-open');
  btn?.setAttribute('aria-expanded', 'true');
  popover.textContent = text;
  positionPopover(slot);
  requestAnimationFrame(() => popover.classList.add('is-open'));
  eggTimer = setTimeout(closeEgg, 3600);

  if (reduced) return;
  const pop = slot.querySelector('[data-sticker-pop]');
  gsap
    .timeline()
    .to(pop, { scale: 0.94, duration: 0.08, ease: 'power2.out' })
    .to(pop, { scale: 1.04, duration: 0.14, ease: 'power2.out' })
    .to(pop, { scale: 1, duration: 0.3, ease: 'elastic.out(1, 0.5)' });

  if (slot.dataset.sticker === 'battery') {
    slot.classList.remove('is-shaking');
    void slot.offsetWidth;
    slot.classList.add('is-shaking');
    setTimeout(() => slot.classList.remove('is-shaking'), 520);
  }
}

function setupStickers() {
  slots.forEach((slot, i) => {
    const btn = slot.querySelector('[data-sticker-btn]');
    const float = slot.querySelector('[data-sticker-float]');
    const face = slot.querySelector('.sticker-face');
    const period = parseFloat(slot.dataset.float || '4');
    let suppressClick = false;

    const floatTween = reduced
      ? null
      : gsap.fromTo(
          float,
          { y: 4 },
          { y: -4, duration: period / 2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.37 },
        );

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (suppressClick) {
        suppressClick = false;
        return;
      }
      openEgg(slot);
    });

    if (reduced) return;

    // 记录拖拽末速度，松手后在安全边界内柔和短距滑行并停留在拖放位置（不弹回、无复位按钮）
    let vx = 0;
    let vy = 0;
    let prevX = 0;
    let prevY = 0;
    let prevT = 0;

    const [drag] = Draggable.create(btn, {
      type: 'x,y',
      bounds: dragBounds || hero,
      edgeResistance: 0.88,
      minimumMovement: 4,
      dragClickables: true,
      zIndexBoost: false,
      onPress() {
        floatTween?.pause();
        gsap.killTweensOf(btn);
        vx = 0;
        vy = 0;
        prevX = this.x;
        prevY = this.y;
        prevT = performance.now();
      },
      onDragStart() {
        dragging = true;
        suppressClick = true;
        closeEgg();
      },
      onDrag() {
        const now = performance.now();
        const dt = Math.max(8, now - prevT);
        vx = (this.x - prevX) / dt;
        vy = (this.y - prevY) / dt;
        prevX = this.x;
        prevY = this.y;
        prevT = now;
      },
      onRelease() {
        dragging = false;
        if (!this.isDragging) {
          floatTween?.resume();
          setTimeout(() => (suppressClick = false), 0);
          return;
        }
        // 计算带安全边界约束的短阻尼微惯性落点，柔和停留在拖放处
        const slideX = Math.max(-36, Math.min(36, vx * 95));
        const slideY = Math.max(-36, Math.min(36, vy * 95));
        let targetX = this.x + slideX;
        let targetY = this.y + slideY;
        if (dragBounds) {
          const br = dragBounds.getBoundingClientRect();
          const elr = btn.getBoundingClientRect();
          const minDx = br.left - elr.left;
          const maxDx = br.right - elr.right;
          const minDy = br.top - elr.top;
          const maxDy = br.bottom - elr.bottom;
          targetX = this.x + Math.max(minDx, Math.min(maxDx, slideX));
          targetY = this.y + Math.max(minDy, Math.min(maxDy, slideY));
        }

        gsap.to(btn, {
          x: targetX,
          y: targetY,
          duration: 0.42,
          ease: 'power3.out',
          onComplete: () => floatTween?.resume(),
        });
        // 轻微触感压弹反馈
        if (face) {
          gsap.fromTo(
            face,
            { scale: 1.05 },
            { scale: 1, duration: 0.36, ease: 'elastic.out(1, 0.65)', clearProps: 'scale' },
          );
        }
      },
    });

    const syncDrag = () => {
      if (fine.matches) {
        drag.enable();
      } else {
        drag.disable();
        gsap.set(btn, { x: 0, y: 0 });
      }
    };
    syncDrag();
    fine.addEventListener('change', syncDrag);
  });

  document.addEventListener('click', closeEgg);
  window.addEventListener('scroll', closeEgg, { passive: true });
  window.addEventListener('resize', () => activeEggSlot && positionPopover(activeEggSlot));
}

/* ---------------------------------------------------------
   4. 滚动离场（外层 slot 驱动 scrub 0.8，与内层 Draggable 位移完全隔离不瞬移）
   --------------------------------------------------------- */
function setupScrollExit() {
  if (reduced || !hero) return;
  const drift = [
    { y: -90, x: 20 },   // starburst (back)
    { y: -120, x: -24 }, // polaroid (back)
    { y: -115, x: -18 }, // sleepy (mid)
    { y: -175, x: -30 }, // clock (mid)
    { y: -145, x: 24 },  // battery (mid)
  ];
  const exitTrack = document.querySelector('[data-hero-p13-track]');
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: exitTrack || hero,
      start: 'top top',
      end: exitTrack ? '36% top' : 'bottom top',
      scrub: 0.7,
    },
  });
  tl.to(titleScroll, { scale: 1.06, opacity: 0, ease: 'none' }, 0);
  slots.forEach((slot, i) => {
    tl.to(slot, { ...drift[i % drift.length], opacity: 0, ease: 'none' }, 0);
  });
  tl.fromTo(cta, { opacity: 1, y: 0 }, { opacity: 0, y: 20, ease: 'none', duration: 0.5, immediateRender: false }, 0);
}

/* ---------------------------------------------------------
   5. 顶栏滚动隐退（> 80px 只留 STORY | RECRUITER）
   --------------------------------------------------------- */
function setupNavRecede() {
  if (!nav) return;
  let lastY = window.scrollY;
  let peek = false;
  const update = () => {
    const y = window.scrollY;
    if (y <= 80) {
      nav.classList.remove('is-receded');
      peek = false;
    } else if (y < lastY - 4) {
      nav.classList.remove('is-receded');
    } else if (y > lastY + 4 && !peek) {
      nav.classList.add('is-receded');
    }
    lastY = y;
  };
  window.addEventListener('scroll', update, { passive: true });
  document.addEventListener('mousemove', (e) => {
    if (window.scrollY <= 80) return;
    if (e.clientY <= 72) {
      peek = true;
      nav.classList.remove('is-receded');
    } else if (peek && e.clientY > 140) {
      peek = false;
      nav.classList.add('is-receded');
    }
  });
  update();
}

/* ---------------------------------------------------------
   6. STORY | RECRUITER 双模式
   --------------------------------------------------------- */
let savedScroll = 0;
let lastFocus = null;

const focusablesIn = (el) =>
  [...el.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(
    (n) => !n.hasAttribute('hidden') && n.offsetParent !== null,
  );

function openRecruiter(targetId) {
  if (!overlay || !overlay.hidden) {
    if (targetId) overlay.querySelector(targetId)?.scrollIntoView({ block: 'start' });
    return;
  }
  savedScroll = window.scrollY;
  lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : toggle;
  closeEgg();
  overlay.hidden = false;
  root.classList.add('is-recruiter');
  toggle?.setAttribute('aria-pressed', 'true');
  overlayScroll.scrollTop = 0;
  if (targetId && targetId !== '#recruiter-top') {
    overlay.querySelector(targetId)?.scrollIntoView({ block: 'start' });
  }
  if (!reduced) gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' });
  overlay.querySelector('[data-recruiter-focus]')?.focus({ preventScroll: true });
}

function closeRecruiter() {
  if (!overlay || overlay.hidden) return;
  const finish = () => {
    overlay.hidden = true;
    root.classList.remove('is-recruiter');
    toggle?.setAttribute('aria-pressed', 'false');
    window.scrollTo(0, savedScroll);
    (toggle ?? lastFocus)?.focus({ preventScroll: true });
  };
  if (reduced) finish();
  else gsap.to(overlay, { opacity: 0, duration: 0.25, ease: 'power2.in', onComplete: finish });
}

function setupModes() {
  toggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    overlay.hidden ? openRecruiter() : closeRecruiter();
  });
  overlay?.querySelectorAll('[data-recruiter-close]').forEach((b) => b.addEventListener('click', closeRecruiter));
  overlayScroll?.addEventListener('click', (e) => {
    if (e.target === overlayScroll) closeRecruiter();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (overlay && !overlay.hidden) closeRecruiter();
      else closeEgg();
      return;
    }
    if (e.key === 'Tab' && overlay && !overlay.hidden) {
      const items = [toggle, ...focusablesIn(overlay)].filter(Boolean);
      const first = items[0];
      const last = items[items.length - 1];
      const inside = items.includes(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  document.querySelectorAll('[data-nav-action]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const href = link.getAttribute('href');
      if (link.dataset.navAction === 'recruiter') openRecruiter(href);
      else smoothScrollTo(document.querySelector(href));
    });
  });

  document.querySelector('[data-nav-top]')?.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });

  cta?.addEventListener('click', (e) => {
    e.preventDefault();
    smoothScrollTo(nextSection);
  });
}

playIntro();
setupParallax();
setupStickers();
setupScrollExit();
setupNavRecede();
setupModes();
