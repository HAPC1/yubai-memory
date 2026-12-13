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

    // 0.12 -> 0.50：同一张 Hero 画面无缝收缩为中央 14 顶点 S 曲线梯形独立漫画框
    .to(
      heroShell,
      {
        clipPath:
          'polygon(77.88% 3.17%, 77.48% 17.91%, 74.45% 33.93%, 70.07% 50.00%, 65.68% 66.07%, 62.64% 82.09%, 62.10% 94.55%, 37.91% 94.55%, 37.44% 82.09%, 34.59% 66.07%, 30.42% 50.00%, 26.26% 33.93%, 23.43% 17.91%, 23.11% 3.17%)',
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
  const scrim = document.querySelector('[data-p14-scrim]');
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
    // 60fps 优化：用轻量暗角层 opacity 替代高开销实时 blur 动画
    .to(scene, { scale: 0.975, duration: 0.26, ease: 'none' }, 0.44)
    .to(scrim, { opacity: 1, duration: 0.26, ease: 'none' }, 0.44)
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
      start: 'top 98%',
      end: 'top 18%',
      scrub: 0.45,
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
    el,
    depth: Number(el.getAttribute('data-gaze-depth') || '1'),
    x: gsap.quickTo(el, 'x', qOpts),
    y: gsap.quickTo(el, 'y', qOpts),
  }));

  const resetAll = () => {
    arts.forEach((m) => (m.x(0), m.y(0)));
    fgs.forEach((m) => {
      if (m.el.dataset.userDragged === 'true' || m.el.classList.contains('is-dragging')) return;
      m.x(0);
      m.y(0);
    });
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
        if (m.el.dataset.userDragged === 'true' || m.el.classList.contains('is-dragging')) return;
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
   5. 底部黑胶进度胶囊（全局滚动进度 + 幕名切换 + 13:14 → 14:30 滚动时钟）
   --------------------------------------------------------- */
function setupVinylProgress() {
  const fill = document.querySelector('[data-vinyl-fill]');
  const label = document.querySelector('[data-vinyl-label]');
  const pill = document.querySelector('[data-vinyl-pill]');
  const clockEl = document.querySelector('[data-vinyl-clock]');

  const START_MIN = 13 * 60 + 14; // 13:14
  const END_MIN = 14 * 60 + 30;   // 14:30
  const SPAN_MIN = END_MIN - START_MIN; // 76 min
  let lastClockText = clockEl?.textContent || '13:14';

  const updateClock = (progress) => {
    if (!clockEl) return;
    // 离开纯 Hero 首屏开始推进，滚到留白空屏底部刚好抵达 14:30
    const norm = Math.max(0, Math.min(1, (progress - 0.08) / 0.92));
    const mins = START_MIN + Math.round(norm * SPAN_MIN);
    const hh = String(Math.floor(mins / 60)).padStart(2, '0');
    const mm = String(mins % 60).padStart(2, '0');
    const text = `${hh}:${mm}`;
    if (text !== lastClockText) {
      lastClockText = text;
      clockEl.textContent = text;
      if (!reduced) {
        clockEl.classList.remove('is-tick');
        void clockEl.offsetWidth;
        clockEl.classList.add('is-tick');
      }
    }
  };

  if (fill || clockEl) {
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate(self) {
        if (fill) fill.style.transform = `scaleX(${self.progress.toFixed(4)})`;
        updateClock(self.progress);
        if (isMobile() && pill) {
          pill.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.6);
        }
      },
    });
  }

  const sections = [...document.querySelectorAll('[data-stage-section]')];
  const countEl = document.querySelector('[data-vinyl-count]');
  const menuEl = document.querySelector('[data-vinyl-chapters]');
  const menuBtn = document.querySelector('[data-vinyl-menu-toggle]');
  const totalStr = String(sections.length).padStart(2, '0');
  const menuItems = [];

  const closeMenu = () => {
    if (!menuEl || !menuBtn) return;
    menuEl.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
  };

  if (menuEl && sections.length > 0) {
    menuEl.innerHTML = '';
    sections.forEach((sec, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vinyl-chapter-item';
      btn.setAttribute('role', 'menuitem');
      const num = String(idx + 1).padStart(2, '0');
      btn.innerHTML = `<span class="vc-idx">${num}</span><span class="vc-name">${sec.dataset.stageSection || `ACT ${num}`}</span>`;
      btn.addEventListener('click', () => {
        closeMenu();
        sec.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      });
      menuEl.appendChild(btn);
      menuItems.push(btn);
    });

    menuBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = menuEl.hidden;
      menuEl.hidden = !willOpen;
      menuBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });

    document.addEventListener('click', (e) => {
      if (!pill?.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  const setActiveChapter = (idx) => {
    const sec = sections[idx];
    if (!sec) return;
    const num = String(idx + 1).padStart(2, '0');
    const nextLabel = sec.dataset.stageSection || '';
    if (countEl) countEl.textContent = `${num}/${totalStr}`;
    if (label && label.textContent !== nextLabel) {
      label.textContent = nextLabel;
      if (!reduced) {
        label.classList.remove('is-swap');
        void label.offsetWidth;
        label.classList.add('is-swap');
      }
    }
    menuItems.forEach((item, i) => item.classList.toggle('is-active', i === idx));
  };

  if (sections.length > 0) setActiveChapter(0);

  sections.forEach((sec, idx) => {
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 52%',
      end: 'bottom 52%',
      onEnter: () => setActiveChapter(idx),
      onEnterBack: () => setActiveChapter(idx),
    });
  });

  // 触屏端漫画分镜居中视口自动聚焦高亮（替代桌面端 hover）
  if (isMobile() || window.matchMedia('(hover: none), (pointer: coarse)').matches) {
    const panels = [...document.querySelectorAll('[data-gaze-panel]')];
    if (panels.length > 0) {
      const focusIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            entry.target.classList.toggle('is-touch-focused', entry.isIntersecting);
          });
        },
        { rootMargin: '-24% 0px -24% 0px', threshold: 0.15 },
      );
      panels.forEach((p) => focusIo.observe(p));
    }
  }
}

/* ---------------------------------------------------------
   6. 全站漫画浮件自由拖拽（字幕 / 旁白条 / 节奏条 / 画中画小框 / 破框透明道具）
      - 与 Hero 贴纸同款抓起微抬 + 惯性滑行，松手停留在拖放处
      - 一旦用户手动拖动，自动冻结该元素的鼠标视差或飞纸滚动动画，绝不弹回
   --------------------------------------------------------- */
function setupDraggableDialoguePills() {
  if (reduced) return;

  const selectors = [
    '[data-draggable-pill]',
    '.micro-inset',
    '.popout-prop',
    '.rhythm-strips',
    '.sheet-caption-bar',
    '.panel-footnote',
    '.pack-card',
    '.rc-copy--photo',
  ].join(', ');

  const items = [...new Set(document.querySelectorAll(selectors))];
  if (!items.length) return;

  const mainBounds = document.querySelector('.proto-main') || document.body;
  const drags = [];

  items.forEach((el) => {
    const isFreePopout = el.classList.contains('popout-prop') || el.classList.contains('micro-inset');
    const stageBounds = isFreePopout
      ? mainBounds
      : el.closest('.hero-p13-sticky, .p14-phone-sticky, .mindscape-stage, .comic-sheet, .sheet-15, section') ||
        mainBounds;

    let vx = 0;
    let vy = 0;
    let prevX = 0;
    let prevY = 0;
    let prevT = 0;

    const [drag] = Draggable.create(el, {
      type: 'x,y',
      bounds: stageBounds,
      edgeResistance: 0.85,
      minimumMovement: 4,
      zIndexBoost: true,
      allowNativeTouchScrolling: false,
      onPress(e) {
        e?.stopPropagation?.();
        // 如果该元素正受落叶飞纸 ScrollTrigger 驱动，先释放滚动控制权
        if (el._flyTween) {
          el._flyTween.scrollTrigger?.kill();
          el._flyTween.kill();
          el._flyTween = null;
        }
        gsap.killTweensOf(el);
        el.dataset.userDragged = 'true';
        el.classList.add('is-dragging');
        gsap.to(el, { scale: 1.035, duration: 0.16, ease: 'power2.out', overwrite: 'auto' });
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
        gsap.to(el, { scale: 1, duration: 0.22, ease: 'power2.out', overwrite: 'auto' });
        if (!this.isDragging) return;

        const slideX = Math.max(-44, Math.min(44, vx * 105));
        const slideY = Math.max(-44, Math.min(44, vy * 105));
        const br = stageBounds.getBoundingClientRect();
        const elr = el.getBoundingClientRect();
        const minDx = br.left - elr.left;
        const maxDx = br.right - elr.right;
        const minDy = br.top - elr.top;
        const maxDy = br.bottom - elr.bottom;

        gsap.to(el, {
          x: this.x + Math.max(minDx, Math.min(maxDx, slideX)),
          y: this.y + Math.max(minDy, Math.min(maxDy, slideY)),
          duration: 0.44,
          ease: 'power3.out',
        });
      },
    });

    if (isMobile()) drag.disable();
    drags.push(drag);
  });

  window.addEventListener('resize', () => {
    const mobile = isMobile();
    drags.forEach((d) => (mobile ? d.disable() : d.enable()));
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

/* ---------------------------------------------------------
   9. 全新满屏曲线 / 闪电漫画页脊线绘制 + 方向切入 + 画中画小格弹射 + SFX 轻弹
   --------------------------------------------------------- */
function setupDynamicComicSheets() {
  if (reduced) return;

  document.querySelectorAll('[data-comic-sheet]').forEach((sheet) => {
    const spines = [...sheet.querySelectorAll('[data-sheet-spine]')];
    if (spines.length) {
      spines.forEach(prepStrokePath);
      gsap.to(spines, {
        strokeDashoffset: 0,
        ease: 'none',
        stagger: 0.04,
        scrollTrigger: {
          trigger: sheet,
          start: 'top 98%',
          end: 'top 20%',
          scrub: 0.45,
        },
      });
    }

    if (!isMobile()) {
      const panels = [...sheet.querySelectorAll('[data-sheet-panel]')];
      panels.forEach((panel, idx) => {
        const dir = panel.getAttribute('data-sheet-panel');
        const fromVars =
          dir === 'top'
            ? { y: -32, opacity: 0.18 }
            : dir === 'left'
              ? { x: -38, opacity: 0.18 }
              : dir === 'right'
                ? { x: 38, opacity: 0.18 }
                : { y: 34, opacity: 0.18 };

        gsap.from(panel, {
          ...fromVars,
          duration: 0.65,
          delay: idx * 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sheet,
            start: 'top 74%',
            toggleActions: 'play none none reverse',
          },
        });

        const media = panel.querySelector('.c-panel-art');
        if (media) {
          gsap.fromTo(
            media,
            { scale: 1.07 },
            {
              scale: 1,
              duration: 0.85,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: sheet,
                start: 'top 74%',
                toggleActions: 'play none none reverse',
              },
            },
          );
        }
      });
    }
  });

  // 画中画小分镜格 & 极细节奏条弹射入场（排除 P13 内已由 Hero 时间线控制的节点）
  document.querySelectorAll('[data-micro-panel]:not([data-p13-reveal])').forEach((el) => {
    gsap.fromTo(
      el,
      { scale: 0.82, y: 18, opacity: 0 },
      {
        scale: 1,
        y: 0,
        opacity: 1,
        duration: 0.54,
        ease: 'back.out(1.7)',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          toggleActions: 'play none none reverse',
        },
      },
    );
  });

  // SFX 拟声词角标弹射
  document.querySelectorAll('[data-sfx]').forEach((tag) => {
    gsap.fromTo(
      tag,
      { scale: 0.55, rotation: -12, opacity: 0 },
      {
        scale: 1,
        rotation: -4,
        opacity: 1,
        duration: 0.48,
        ease: 'back.out(1.9)',
        scrollTrigger: {
          trigger: tag,
          start: 'top 88%',
          toggleActions: 'play none none reverse',
        },
      },
    );
  });
}

/* ---------------------------------------------------------
   9B. 参考图 6：落叶式 4 张透明纸张跨分镜飞舞联动（随滚动掠过闪电裂口并探出底边）
   --------------------------------------------------------- */
function setupFlyingPaperCascade() {
  if (reduced || isMobile()) return;
  const rushSheet = document.querySelector('#sheet-rush');
  if (!rushSheet) return;

  const motions = [
    { sel: '[data-fly-prop="1"]', from: { x: -42, y: -36, rotation: -30 }, to: { x: 46, y: 52, rotation: 8 } },
    { sel: '[data-fly-prop="2"]', from: { x: 54, y: -24, rotation: 34 }, to: { x: -34, y: 68, rotation: -12 } },
    { sel: '[data-fly-prop="3"]', from: { x: -24, y: -30, rotation: -24 }, to: { x: 38, y: 58, rotation: 16 } },
    { sel: '[data-fly-prop="4"]', from: { x: 36, y: -42, rotation: 10 }, to: { x: -28, y: 42, rotation: 32 } },
  ];

  motions.forEach(({ sel, from, to }) => {
    const el = rushSheet.querySelector(sel);
    if (!el) return;
    el._flyTween = gsap.fromTo(el, from, {
      ...to,
      ease: 'none',
      scrollTrigger: {
        trigger: rushSheet,
        start: 'top 85%',
        end: 'bottom 20%',
        scrub: 0.7,
      },
    });
  });
}

/* ---------------------------------------------------------
   10. 空屏简历引导页 & 黄蓝双线门外发展页（脊线续绘 + 路线筛选 + 节点显现）
   --------------------------------------------------------- */
function setupBridgeAndEvolution() {
  const bridge = document.querySelector('[data-recruiter-bridge]');
  const evo = document.querySelector('[data-story-evolution]');

  // 10A. 空屏内点击「向下展开发展页」平滑滚至发展页
  bridge?.querySelector('.bridge-continue-cue')?.addEventListener('click', (e) => {
    const href = e.currentTarget.getAttribute('href');
    const target = href ? document.querySelector(href) : null;
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  });

  // 10B. 发展页黄蓝路线筛选器（ALL / YELLOW / BLUE）
  if (evo) {
    const tabs = [...evo.querySelectorAll('[data-evo-filter]')];
    const rows = [...evo.querySelectorAll('[data-evo-node]')];

    const applyTrack = (track) => {
      evo.setAttribute('data-active-track', track);
      tabs.forEach((tab) => {
        const active = tab.getAttribute('data-evo-filter') === track;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      rows.forEach((row) => {
        const rowTrack = row.getAttribute('data-evo-track');
        const dimmed = track !== 'all' && rowTrack !== track;
        row.classList.toggle('is-dimmed', dimmed);
      });
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const track = tab.getAttribute('data-evo-filter') || 'all';
        applyTrack(track);
      });
    });
  }

  if (reduced) return;

  // 10C. 空屏黄蓝双线顺着滚动从 #sheet-exit 底部 x=806 连续滑入归中至 x=720
  if (bridge) {
    const core = [...bridge.querySelectorAll('[data-bridge-spine-core]')];
    const glows = [...bridge.querySelectorAll('[data-bridge-spine]')];
    const allPaths = [...core, ...glows];
    allPaths.forEach(prepStrokePath);

    if (allPaths.length) {
      gsap.to(allPaths, {
        strokeDashoffset: 0,
        ease: 'none',
        stagger: 0.02,
        scrollTrigger: {
          trigger: bridge,
          start: 'top 96%',
          end: 'bottom bottom',
          scrub: 0.45,
        },
      });
    }

    const reveals = [...bridge.querySelectorAll('[data-bridge-reveal]')];
    if (reveals.length) {
      gsap.from(reveals, {
        y: 22,
        opacity: 0,
        duration: 0.62,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: bridge,
          start: 'top 68%',
          toggleActions: 'play none none reverse',
        },
      });
    }
  }

  // 10D. 发展页顶部黄蓝承接颈 + 中轴双线随滚动延展 + 左右分支节点渐次显现
  if (evo) {
    const neckPaths = [...evo.querySelectorAll('[data-evo-neck-core], [data-evo-neck]')];
    neckPaths.forEach(prepStrokePath);
    if (neckPaths.length) {
      gsap.to(neckPaths, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: evo,
          start: 'top 94%',
          end: 'top 62%',
          scrub: 0.4,
        },
      });
    }

    const timeline = evo.querySelector('[data-evo-timeline]');
    const spineFill = evo.querySelector('[data-evo-spine-fill]');
    if (timeline && spineFill) {
      gsap.fromTo(
        spineFill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: timeline,
            start: 'top 76%',
            end: 'bottom 68%',
            scrub: 0.45,
          },
        },
      );
    }

    const evoNodes = [...evo.querySelectorAll('[data-evo-node]')];
    evoNodes.forEach((row) => {
      const isYellow = row.getAttribute('data-evo-track') === 'yellow';
      const card = row.querySelector('.evo-card');
      if (!card) return;
      gsap.from(card, {
        x: isMobile() ? 0 : isYellow ? -26 : 26,
        y: 18,
        opacity: 0,
        duration: 0.56,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: row,
          start: 'top 84%',
          toggleActions: 'play none none reverse',
        },
      });
    });
  }
}

setupHeroToP13Morph();
setupP14ThenPhoneRise();
setupMindscapeCinema();
setupSantioniHoldMoveDesk();
setupP15TwoPanels();
setupDynamicComicSheets();
setupFlyingPaperCascade();

/* ---------------------------------------------------------
   4B. 故事页 23 张分镜双层视差 + 破框弹出（Pop-out）+ 微呼吸感
       - 滚动景深：GSAP ScrollTrigger scrub yPercent（全端 60fps）
       - 破框/切入：前景在滚入瞬间带位移缩放切入（PRE03 / 15B / PICKUP 跨越漫画黑框）
       - 微呼吸缓动：IntersectionObserver 切换 .is-inview，离屏自动暂停省电
       - 桌面指针：仅驱动视口内画面与破框前景反向错位
   --------------------------------------------------------- */
function setupLayeredParallax() {
  if (reduced) return;

  const frames = [...document.querySelectorAll('[data-parallax-frame]')];
  const popouts = [...document.querySelectorAll('[data-popout-fg]')];
  if (!frames.length && !popouts.length) return;

  const qOpts = { duration: 0.55, ease: 'power3.out' };
  const pointerItems = [];
  const ioTargets = new Map();

  frames.forEach((frame) => {
    const bg = frame.querySelector('[data-parallax-bg]');
    const fg = frame.querySelector('[data-parallax-fg]');
    const cutin = frame.querySelector('[data-parallax-cutin]');
    if (!bg || !fg) return;

    const strength = Number(frame.getAttribute('data-parallax-strength') || '1');
    const enableScroll = frame.getAttribute('data-parallax-scroll') !== 'false';
    const enablePointer = frame.getAttribute('data-parallax-pointer') !== 'false';
    const triggerEl = frame.closest('[data-gaze-stage], section') || frame;

    if (enableScroll) {
      const bgShift = Math.min(4.2, 3.0 * strength);
      const fgShift = Math.min(3.6, 2.5 * strength);

      gsap.fromTo(
        bg,
        { yPercent: -bgShift },
        {
          yPercent: bgShift,
          ease: 'none',
          scrollTrigger: {
            trigger: triggerEl,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.45,
          },
        },
      );

      gsap.fromTo(
        fg,
        { yPercent: fgShift },
        {
          yPercent: -fgShift,
          ease: 'none',
          scrollTrigger: {
            trigger: triggerEl,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.45,
          },
        },
      );
    }

    const entryRaw = cutin?.getAttribute('data-parallax-cutin');
    if (cutin && entryRaw) {
      try {
        const entry = JSON.parse(entryRaw);
        gsap.fromTo(
          cutin,
          {
            x: entry.x || 0,
            y: entry.y || 0,
            scale: entry.scale || 1,
            rotation: entry.rotate || 0,
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            rotation: 0,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: triggerEl,
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          },
        );
      } catch (_) {}
    }

    const item = {
      el: frame,
      strength,
      visible: false,
      bgX: enablePointer ? gsap.quickTo(bg, 'x', qOpts) : null,
      bgY: enablePointer ? gsap.quickTo(bg, 'y', qOpts) : null,
      fgX: enablePointer ? gsap.quickTo(fg, 'x', qOpts) : null,
      fgY: enablePointer ? gsap.quickTo(fg, 'y', qOpts) : null,
    };
    if (enablePointer) pointerItems.push(item);
    ioTargets.set(frame, item);
  });

  popouts.forEach((el) => {
    const strength = Number(el.getAttribute('data-popout-strength') || '1.15');
    const triggerEl = el.closest('[data-gaze-stage], section') || el;
    const entryRaw = el.getAttribute('data-popout-entry');

    gsap.fromTo(
      el,
      { yPercent: 3.6 },
      {
        yPercent: -4.2,
        ease: 'none',
        scrollTrigger: {
          trigger: triggerEl,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.45,
        },
      },
    );

    if (entryRaw) {
      try {
        const entry = JSON.parse(entryRaw);
        gsap.fromTo(
          el,
          {
            x: entry.x || 0,
            y: entry.y || 0,
            scale: entry.scale || 0.93,
            rotation: entry.rotate || 0,
            opacity: 0.01,
          },
          {
            x: 0,
            y: 0,
            scale: 1.03,
            rotation: 0,
            opacity: 1,
            duration: 0.78,
            ease: 'back.out(1.35)',
            scrollTrigger: {
              trigger: triggerEl,
              start: 'top 78%',
              toggleActions: 'play none none reverse',
            },
          },
        );
      } catch (_) {}
    }

    const item = {
      el,
      strength,
      visible: false,
      bgX: null,
      bgY: null,
      fgX: gsap.quickTo(el, 'x', qOpts),
      fgY: gsap.quickTo(el, 'y', qOpts),
    };
    pointerItems.push(item);
    ioTargets.set(el, item);
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const item = ioTargets.get(entry.target);
          if (!item) return;
          item.visible = entry.isIntersecting;
          entry.target.classList.toggle('is-inview', entry.isIntersecting);
          if (!entry.isIntersecting) {
            item.bgX?.(0);
            item.bgY?.(0);
            item.fgX?.(0);
            item.fgY?.(0);
          }
        });
      },
      { rootMargin: '120px 0px' },
    );
    ioTargets.forEach((_, target) => io.observe(target));
  } else {
    ioTargets.forEach((item, target) => {
      item.visible = true;
      target.classList.add('is-inview');
    });
  }

  const resetPointerLayers = () => {
    pointerItems.forEach((item) => {
      item.bgX?.(0);
      item.bgY?.(0);
      item.fgX?.(0);
      item.fgY?.(0);
    });
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      if (!fineDesktop.matches || e.pointerType !== 'mouse') return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;

      for (let i = 0; i < pointerItems.length; i++) {
        const item = pointerItems[i];
        if (!item.visible) continue;
        const s = item.strength;
        item.bgX?.(-nx * 10 * s);
        item.bgY?.(-ny * 7 * s);
        item.fgX?.(nx * 13 * s);
        item.fgY?.(ny * 9 * s);
      }
    },
    { passive: true },
  );

  document.addEventListener('pointerleave', resetPointerLayers);
  fineDesktop.addEventListener('change', (ev) => {
    if (!ev.matches) resetPointerLayers();
  });
}

setupSantioniGaze();
setupLayeredParallax();
setupVinylProgress();
setupBridgeAndEvolution();
