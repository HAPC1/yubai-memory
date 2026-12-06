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
  const titleChars = [...(title?.querySelectorAll('[data-hero-char]') ?? [])];
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from(nav, { y: -12, opacity: 0, duration: 0.36 }, 0);
  if (titleChars.length > 0) {
    tl.fromTo(
      titleChars,
      { yPercent: 108, opacity: 0, fontWeight: 300 },
      { yPercent: 0, opacity: 1, fontWeight: 700, duration: 0.56, stagger: 0.024, ease: 'power3.out' },
      0.08,
    );
  } else {
    tl.from(title, { y: 24, opacity: 0, duration: 0.52 }, 0.1);
  }
  tl.from(pops, { scale: 0.62, opacity: 0, duration: 0.38, ease: 'back.out(1.6)', stagger: 0.06 }, 0.34)
    .from(cta, { y: 8, opacity: 0, duration: 0.28 }, 0.64)
    .add(() => gsap.set([nav, title, ...titleChars, ...pops, cta], { clearProps: 'transform,fontWeight' }));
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

    // 仅在桌面精确指针端按需初始化 Draggable，触屏端彻底不绑定拖拽以防与竖向滑屏冲突
    let drag = null;
    let vx = 0;
    let vy = 0;
    let prevX = 0;
    let prevY = 0;
    let prevT = 0;

    const ensureDraggable = () => {
      if (drag) return drag;
      const [instance] = Draggable.create(btn, {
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
      drag = instance;
      return drag;
    };

    const syncDrag = () => {
      if (fine.matches) {
        ensureDraggable().enable();
      } else if (drag) {
        drag.disable();
        gsap.set(btn, { x: 0, y: 0, clearProps: 'touchAction' });
      }
    };
    syncDrag();
    fine.addEventListener('change', syncDrag);
  });

  // 首屏入场后 1.35s 对 2 枚核心贴纸做一次轻量摇晃微引导（Affordance），提示可点击/可拖拽
  if (!reduced && slots.length > 0) {
    const hintTargets = slots
      .filter((s) => s.dataset.sticker === 'clock' || s.dataset.sticker === 'sleepy')
      .map((s) => s.querySelector('[data-sticker-pop]'))
      .filter(Boolean);
    if (hintTargets.length > 0) {
      gsap.delayedCall(1.35, () => {
        if (dragging || activeEggSlot || window.scrollY > 40) return;
        hintTargets.forEach((el, idx) => {
          gsap
            .timeline({ delay: idx * 0.22 })
            .to(el, { rotate: -5, y: -4, scale: 1.04, duration: 0.14, ease: 'power2.out' })
            .to(el, { rotate: 4.5, y: -2, duration: 0.14, ease: 'power2.inOut' })
            .to(el, { rotate: -2, duration: 0.12, ease: 'power2.inOut' })
            .to(el, { rotate: 0, y: 0, scale: 1, duration: 0.22, ease: 'power2.out', clearProps: 'transform' });
        });
      });
    }
  }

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
   5. Hero 首屏 CTA 与全局双模式事件联动（导航与双模式由 site-mode.js 统一接管）
   --------------------------------------------------------- */
function setupHeroNavigation() {
  window.addEventListener('yubai:close-eggs', closeEgg);

  cta?.addEventListener('click', (e) => {
    e.preventDefault();
    smoothScrollTo(nextSection);
  });
}

playIntro();
setupParallax();
setupStickers();
setupScrollExit();
setupHeroNavigation();
