import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Draggable } from 'gsap/Draggable';

gsap.registerPlugin(ScrollTrigger, Draggable);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fineDesktop = window.matchMedia('(pointer: fine) and (min-width: 768px)');
const isMobile = () => window.innerWidth < 768;

function prepStrokePath(path) {
  if (!(path instanceof SVGPathElement)) return 0;
  const len = path.getTotalLength();
  gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
  return len;
}

/* ---------------------------------------------------------
   1. ACT 0 · HERO 首屏单图顺滑变形进入 PAGE 13（Santioni 式自然分镜线入场）
      - 0%：100% 纯净 Hero（零分镜线，贴纸可自由拖拽）
      - 6%→38%：黄蓝双色粗分镜脊线自然滑下
      - 14%→52%：同一张 Hero 画面平滑缩进中央倒梯形独立框，同时左右独立漫画框展开
   --------------------------------------------------------- */
function setupHeroToP13Morph() {
  const track = document.querySelector('[data-hero-p13-track]');
  const heroShell = document.querySelector('[data-p13-hero-shell]');
  const heroWash = document.querySelector('[data-p13-hero-wash]');
  const sideLeft = document.querySelector('[data-p13-side="left"]');
  const sideRight = document.querySelector('[data-p13-side="right"]');
  const borders = document.querySelector('[data-p13-borders]');
  const node = document.querySelector('[data-p13-node]');
  const reveals = [...document.querySelectorAll('[data-p13-reveal]')];
  const pillL = document.querySelector('[data-p13-pill="left"]');
  const pillR = document.querySelector('[data-p13-pill="right"]');
  const spinePaths = [...document.querySelectorAll('[data-p13-spine]')];
  const vinylPill = document.querySelector('[data-vinyl-pill]');
  if (!track || !heroShell) return;

  if (reduced || isMobile()) {
    gsap.set([sideLeft, sideRight, borders, node, ...reveals, pillL, pillR], { opacity: 1 });
    return;
  }

  spinePaths.forEach(prepStrokePath);
  gsap.set(sideLeft, { xPercent: -10, opacity: 0 });
  gsap.set(sideRight, { xPercent: 10, opacity: 0 });
  gsap.set(pillL, { x: -36, opacity: 0 });
  gsap.set(pillR, { x: 36, opacity: 0 });
  gsap.set(node, { scale: 0.5, opacity: 0 });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.65,
      onUpdate(self) {
        // 离开纯 Hero 首屏开始显露分镜线时，底部黑胶迷你进度胶囊平滑浮现
        vinylPill?.classList.toggle('is-visible', self.progress >= 0.14);
      },
    },
  });

  // 0.05 -> 0.36：粗黑脊骨 + 黄蓝动能光条从顶到底自然滑下
  tl.to(spinePaths, { strokeDashoffset: 0, duration: 0.31, ease: 'none', stagger: 0.015 }, 0.05)

    // 0.12 -> 0.50：同一张 Hero 画面无缝收缩为中央倒梯形独立漫画框（图二精确坐标）
    .to(
      heroShell,
      {
        clipPath: 'polygon(23.2% 3.2%, 77.6% 3.2%, 62.6% 94.5%, 37.6% 94.5%)',
        duration: 0.38,
        ease: 'power2.inOut',
      },
      0.12,
    )
    .to(heroWash, { opacity: 1, duration: 0.28, ease: 'none' }, 0.22)

    // 0.20 -> 0.52：左右两侧独立漫画框滑入显现 + 图二锐利独立框线浮现
    .to(sideLeft, { xPercent: 0, opacity: 1, duration: 0.32, ease: 'power2.out' }, 0.2)
    .to(sideRight, { xPercent: 0, opacity: 1, duration: 0.32, ease: 'power2.out' }, 0.2)
    .to(borders, { opacity: 1, duration: 0.22, ease: 'none' }, 0.34)

    // 0.44 -> 0.62：角标、Zzz、跨页暗色圆锚点与跨线圆角横条弹出
    .to(reveals, { opacity: 1, duration: 0.16, ease: 'power2.out' }, 0.44)
    .to(node, { scale: 1, opacity: 1, duration: 0.16, ease: 'back.out(1.7)' }, 0.46)
    .to(pillL, { x: 0, opacity: 1, duration: 0.16, ease: 'power3.out' }, 0.48)
    .to(pillR, { x: 0, opacity: 1, duration: 0.16, ease: 'power3.out' }, 0.52)

    // 0.68 -> 1.00：充分停顿赏味第 13 页与鼠标视差，随后顺滑滚入第 14 页
    .to({}, { duration: 0.32 });
}

/* ---------------------------------------------------------
   2. ACT 1 · PAGE 14 完整展示 → 巨型倾斜手机升起（图四完全展示后再升图三手机）
   --------------------------------------------------------- */
function setupP14ThenPhoneRise() {
  const track = document.querySelector('[data-p14-phone-track]');
  const scene = document.querySelector('[data-p14-scene]');
  const spineGlows = [...document.querySelectorAll('[data-p14-spine]')];
  const yNode = document.querySelector('[data-p14-y]');
  const pillL = document.querySelector('[data-p14-pill="left"]');
  const pillR = document.querySelector('[data-p14-pill="right"]');
  const phone = document.querySelector('[data-phone-shell]');
  const phoneScreen = document.querySelector('[data-phone-screen]');
  const barTR = document.querySelector('[data-p14-bar="tr"]');
  const barBL = document.querySelector('[data-p14-bar="bl"]');
  const vinylPill = document.querySelector('[data-vinyl-pill]');
  if (!track || !scene || !phone) return;

  if (reduced) {
    gsap.set(phone, { y: 0, scale: 1, rotation: -11, opacity: 1 });
    phoneScreen?.classList.add('is-alert');
    return;
  }

  spineGlows.forEach(prepStrokePath);
  if (yNode) gsap.set(yNode, { scale: 0, rotation: 0 });
  if (pillL) gsap.set(pillL, { x: -48, opacity: 0 });
  if (pillR) gsap.set(pillR, { x: 48, opacity: 0 });

  gsap.set(phone, { y: '112vh', scale: 0.9, rotation: -18, opacity: 0 });
  gsap.set(barTR, { x: 150, opacity: 0 });
  gsap.set(barBL, { x: -150, opacity: 0 });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.68,
      onUpdate(self) {
        const alertOn = self.progress >= 0.70;
        phoneScreen?.classList.toggle('is-alert', alertOn);
        vinylPill?.classList.toggle('is-shock', alertOn);
      },
    },
  });

  // 0.00 -> 0.36：P14 完整展示阶段（黄蓝动能脊线沿 Y 字一路汇流至底部 40%，字幕条到位，画面无遮挡）
  tl.to(spineGlows, { strokeDashoffset: 0, duration: 0.34, ease: 'none' }, 0)
    .to(yNode, { scale: 1, rotation: 45, duration: 0.1, ease: 'back.out(2)' }, 0.16)
    .to(pillL, { x: 0, opacity: 1, duration: 0.14, ease: 'power3.out' }, 0.08)
    .to(pillR, { x: 0, opacity: 1, duration: 0.14, ease: 'power3.out' }, 0.14)

    // 0.36 -> 0.44：给读者留出 P14 完全展露的呼吸停顿

    // 0.44 -> 0.72：P14 展示完全后！巨型倾斜手机 (-11deg) 从底部升起压在 P14 上，双警报条射出
    .to(scene, { filter: 'brightness(0.56) blur(2.5px)', scale: 0.975, duration: 0.26, ease: 'none' }, 0.44)
    .to(phone, { y: 0, scale: 1.04, rotation: -11, opacity: 1, duration: 0.28, ease: 'power3.out' }, 0.44)
    .to(barTR, { x: 0, opacity: 1, duration: 0.18, ease: 'power3.out' }, 0.54)
    .to(barBL, { x: 0, opacity: 1, duration: 0.18, ease: 'power3.out' }, 0.56)

    // 0.73 -> 0.85：警报红锁屏 + 高频震动强调 76 分钟倒计时
    .to(phone, { rotation: -9.2, duration: 0.035, ease: 'none' }, 0.73)
    .to(phone, { rotation: -12.6, duration: 0.035, ease: 'none' }, 0.765)
    .to(phone, { rotation: -11, duration: 0.035, ease: 'none' }, 0.8)

    // 0.85 -> 1.00：定格赏味，随后顺滑滚入 P15 双分镜页（收拾东西 × 3D 视频）
    .to({}, { duration: 0.15 });
}

/* ---------------------------------------------------------
   3. ACT 2 · PAGE 15 双分镜页（全局黄蓝脊骨无缝续接 + 收拾东西 / 3D 视频）
   --------------------------------------------------------- */
function setupP15TwoPanels() {
  if (reduced) return;

  const sheet15 = document.querySelector('#page-15');
  const spineGlows = [...document.querySelectorAll('[data-p15-spine]')];
  const leftP = document.querySelector('[data-p15-panel="left"]');
  const rightP = document.querySelector('[data-p15-panel="right"]');
  if (!sheet15) return;

  spineGlows.forEach(prepStrokePath);

  gsap.to(spineGlows, {
    strokeDashoffset: 0,
    ease: 'none',
    scrollTrigger: {
      trigger: sheet15,
      start: 'top 78%',
      end: 'top 12%',
      scrub: 0.5,
    },
  });

  if (!isMobile() && leftP && rightP) {
    gsap.from(leftP, {
      x: -36,
      opacity: 0.2,
      duration: 0.6,
      ease: 'power3.out',
      scrollTrigger: { trigger: sheet15, start: 'top 72%', toggleActions: 'play none none reverse' },
    });
    gsap.from(rightP, {
      x: 36,
      opacity: 0.2,
      duration: 0.65,
      ease: 'power3.out',
      scrollTrigger: { trigger: sheet15, start: 'top 66%', toggleActions: 'play none none reverse' },
    });
  }

  document.querySelectorAll('[data-jagged]').forEach((el) => {
    gsap.fromTo(
      el,
      { clipPath: 'inset(0 100% 0 0)' },
      {
        clipPath: 'inset(0 0% 0 0)',
        duration: 0.65,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 86%', toggleActions: 'play none none reverse' },
      },
    );
  });
}

/* ---------------------------------------------------------
   4. Santioni Spirits 同源 GazeParallax 指针跟随漫画框系统
      （仅桌面精细指针生效；保持跨页粗脊骨坐标精准不错位）
   --------------------------------------------------------- */
function setupSantioniGaze() {
  if (reduced) return;

  const qOpts = { duration: 0.65, ease: 'power3.out' };
  const arts = [...document.querySelectorAll('[data-gaze-art]')].map((el) => ({
    depth: Number(el.getAttribute('data-gaze-depth') || '1'),
    x: gsap.quickTo(el, 'x', qOpts),
    y: gsap.quickTo(el, 'y', qOpts),
  }));
  const fgs = [...document.querySelectorAll('[data-gaze-fg]')].map((el) => ({
    depth: Number(el.getAttribute('data-gaze-depth') || '1'),
    x: gsap.quickTo(el, 'x', qOpts),
    y: gsap.quickTo(el, 'y', qOpts),
  }));

  const resetAll = () => {
    arts.forEach((m) => (m.x(0), m.y(0)));
    fgs.forEach((m) => (m.x(0), m.y(0)));
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      if (!fineDesktop.matches || e.pointerType !== 'mouse') return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;

      arts.forEach((m) => {
        m.x(-nx * 24 * m.depth);
        m.y(-ny * 16 * m.depth);
      });
      fgs.forEach((m) => {
        m.x(nx * 14 * m.depth);
        m.y(ny * 9 * m.depth);
      });
    },
    { passive: true },
  );

  document.addEventListener('pointerleave', resetAll);
  fineDesktop.addEventListener('change', (ev) => {
    if (!ev.matches) resetAll();
  });

  // 悬停单格聚焦高亮（Santioni Interaction3D uHover）
  document.querySelectorAll('[data-gaze-stage]').forEach((stage) => {
    const panels = [...stage.querySelectorAll('[data-gaze-panel]')];
    panels.forEach((panel) => {
      panel.addEventListener('pointerenter', () => {
        if (!fineDesktop.matches) return;
        stage.classList.add('has-hover-panel');
        panel.classList.add('is-hovered');
      });
      panel.addEventListener('pointerleave', () => {
        panel.classList.remove('is-hovered');
        if (!panels.some((p) => p.classList.contains('is-hovered'))) {
          stage.classList.remove('has-hover-panel');
        }
      });
    });
  });
}

/* ---------------------------------------------------------
   5. 底部黑胶进度胶囊（全局滚动进度 + 幕名切换）
   --------------------------------------------------------- */
function setupVinylProgress() {
  const fill = document.querySelector('[data-vinyl-fill]');
  const label = document.querySelector('[data-vinyl-label]');
  const pill = document.querySelector('[data-vinyl-pill]');

  if (fill) {
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate(self) {
        fill.style.transform = `scaleX(${self.progress.toFixed(4)})`;
        if (isMobile() && pill) {
          pill.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.6);
        }
      },
    });
  }

  document.querySelectorAll('[data-stage-section]').forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 52%',
      end: 'bottom 52%',
      onEnter: () => label && (label.textContent = sec.dataset.stageSection),
      onEnterBack: () => label && (label.textContent = sec.dataset.stageSection),
    });
  });
}

/* ---------------------------------------------------------
   6. 全局台词弹幕自由拖拽（与 Hero 贴纸同款物理手感，松手停留在拖放处）
   --------------------------------------------------------- */
function setupDraggableDialoguePills() {
  if (reduced) return;

  const pills = [...document.querySelectorAll('[data-draggable-pill]')];
  if (!pills.length) return;

  const drags = [];

  pills.forEach((el) => {
    const stageBounds =
      el.closest('.hero-p13-sticky, .p14-phone-sticky, .mindscape-stage, section') ||
      document.body;

    let vx = 0;
    let vy = 0;
    let prevX = 0;
    let prevY = 0;
    let prevT = 0;

    const [drag] = Draggable.create(el, {
      type: 'x,y',
      bounds: stageBounds,
      edgeResistance: 0.88,
      minimumMovement: 4,
      zIndexBoost: true,
      onPress() {
        gsap.killTweensOf(el);
        el.classList.add('is-dragging');
        vx = 0;
        vy = 0;
        prevX = this.x;
        prevY = this.y;
        prevT = performance.now();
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
        el.classList.remove('is-dragging');
        if (!this.isDragging) return;

        const slideX = Math.max(-36, Math.min(36, vx * 95));
        const slideY = Math.max(-36, Math.min(36, vy * 95));
        const br = stageBounds.getBoundingClientRect();
        const elr = el.getBoundingClientRect();
        const minDx = br.left - elr.left;
        const maxDx = br.right - elr.right;
        const minDy = br.top - elr.top;
        const maxDy = br.bottom - elr.bottom;

        gsap.to(el, {
          x: this.x + Math.max(minDx, Math.min(maxDx, slideX)),
          y: this.y + Math.max(minDy, Math.min(maxDy, slideY)),
          duration: 0.42,
          ease: 'power3.out',
        });
      },
    });

    if (!fineDesktop.matches) drag.disable();
    drags.push(drag);
  });

  fineDesktop.addEventListener('change', (ev) => {
    drags.forEach((d) => (ev.matches ? d.enable() : d.disable()));
  });
}

/* ---------------------------------------------------------
   7. 绝区零「影画节点 Mindscape Cinema」显影交互
      - 点击或悬停节点：黑白线稿 -> 全彩显影 + 局部打光 + 切换右侧磨砂信息卡
   --------------------------------------------------------- */
function setupMindscapeCinema() {
  const stage = document.querySelector('[data-mindscape-stage]');
  if (!stage) return;

  const btns = [...stage.querySelectorAll('[data-ms-node]')];
  const panels = [...stage.querySelectorAll('[data-ms-panel]')];
  const toggleBtn = stage.querySelector('[data-ms-toggle-develop]');
  const devLabel = stage.querySelector('[data-ms-dev-label]');

  const setDeveloped = (developed) => {
    stage.setAttribute('data-developed', developed ? 'true' : 'false');
    if (devLabel) {
      devLabel.textContent = developed
        ? '当前：全彩显影态（点击切回黑白线稿）'
        : '当前：黑白线稿态（点击显影全彩）';
    }
  };

  const activateNode = (nodeId, accent, develop = true) => {
    if (accent) stage.setAttribute('data-accent', accent);
    if (develop) setDeveloped(true);

    btns.forEach((b) => {
      const active = b.getAttribute('data-ms-node') === nodeId;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    panels.forEach((p) => {
      const active = p.getAttribute('data-ms-panel') === nodeId;
      p.classList.toggle('is-active', active);
      p.hidden = !active;
    });
  };

  btns.forEach((btn) => {
    const id = btn.getAttribute('data-ms-node');
    const accent = btn.getAttribute('data-ms-accent');
    btn.addEventListener('click', () => activateNode(id, accent, true));
    btn.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') activateNode(id, accent, true);
    });
  });

  toggleBtn?.addEventListener('click', () => {
    const cur = stage.getAttribute('data-developed') === 'true';
    setDeveloped(!cur);
  });
}

/* ---------------------------------------------------------
   8. Santioni 同款第一人称桌面（HOLD & MOVE 拖动探索教育背景 & 技能）
   --------------------------------------------------------- */
function setupSantioniHoldMoveDesk() {
  const desk = document.querySelector('[data-santioni-desk]');
  if (!desk) return;

  const hand = desk.querySelector('[data-sd-hand]');
  const zones = [...desk.querySelectorAll('[data-sd-zone]')];
  const cards = [...desk.querySelectorAll('[data-sd-card]')];
  const insets = [...desk.querySelectorAll('[data-sd-inset]')];

  const setZone = (zoneId) => {
    if (!zoneId) return;
    desk.setAttribute('data-active-zone', zoneId);
    zones.forEach((z) => z.classList.toggle('is-active', z.getAttribute('data-sd-zone') === zoneId));
    insets.forEach((i) => i.classList.toggle('is-active', i.getAttribute('data-sd-inset') === zoneId));
    cards.forEach((c) => {
      const active = c.getAttribute('data-sd-card') === zoneId;
      c.classList.toggle('is-active', active);
      c.hidden = !active;
    });
  };

  zones.forEach((z) => {
    const id = z.getAttribute('data-sd-zone');
    z.addEventListener('click', () => setZone(id));
    z.addEventListener('pointerenter', () => setZone(id));
  });

  if (hand && !reduced) {
    const stage = desk.querySelector('.sd-props-stage') || desk;
    const detectClosestZone = () => {
      const hr = hand.getBoundingClientRect();
      const hx = hr.left + hr.width * 0.22;
      const hy = hr.top + hr.height * 0.35;
      let bestId = null;
      let bestDist = Infinity;
      zones.forEach((z) => {
        const zr = z.getBoundingClientRect();
        const zx = zr.left + zr.width / 2;
        const zy = zr.top + zr.height / 2;
        const d = Math.hypot(hx - zx, hy - zy);
        if (d < bestDist) {
          bestDist = d;
          bestId = z.getAttribute('data-sd-zone');
        }
      });
      if (bestId) setZone(bestId);
    };

    Draggable.create(hand, {
      type: 'x,y',
      bounds: stage,
      edgeResistance: 0.85,
      onDrag: detectClosestZone,
      onRelease: detectClosestZone,
    });
  }
}

setupHeroToP13Morph();
setupP14ThenPhoneRise();
setupMindscapeCinema();
setupSantioniHoldMoveDesk();
setupP15TwoPanels();
setupSantioniGaze();
setupVinylProgress();
setupDraggableDialoguePills();
