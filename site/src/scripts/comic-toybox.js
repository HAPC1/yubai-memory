import { gsap } from 'gsap';
import { Draggable } from 'gsap/Draggable';

gsap.registerPlugin(Draggable);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => window.innerWidth < 768;

const DRAGGABLE_SELECTOR = [
  '[data-draggable-pill]',
  '.micro-inset',
  '.popout-prop',
  '.rhythm-strips',
  '.sheet-caption-bar',
  '.panel-footnote',
  '.pack-card',
  '.rc-copy--photo',
].join(', ');

const stateMap = new WeakMap();
const registeredEls = new Set();
let selectedEl = null;
let hudSyncRaf = 0;

// DOM refs
const hud = document.querySelector('[data-toy-hud]');
const hudReadout = document.querySelector('[data-hud-readout]');
const hudRotate = document.querySelector('[data-hud-rotate]');
const hudScale = document.querySelector('[data-hud-scale]');
const hudPinBtn = document.querySelector('[data-hud-pin]');
const hudFlipCardBtn = document.querySelector('[data-hud-flip-card]');
const hudDeleteBtn = document.querySelector('[data-hud-delete]');
const spawnLayer = document.querySelector('[data-toy-spawn-layer]');
const mainBounds = document.querySelector('.proto-main') || document.body;

function getInitRotation(el) {
  const tr = getComputedStyle(el).transform;
  if (!tr || tr === 'none') return 0;
  try {
    const m = new DOMMatrixReadOnly(tr);
    return Math.round((Math.atan2(m.b, m.a) * 180) / Math.PI);
  } catch {
    return 0;
  }
}

function applyTransform(el, st, animate = false) {
  const vars = {
    x: st.x,
    y: st.y,
    scaleX: st.scale * st.flipX,
    scaleY: st.scale,
    rotation: st.rot,
    overwrite: 'auto',
  };
  if (animate && !reduced) {
    gsap.to(el, { ...vars, duration: 0.24, ease: 'power3.out', onUpdate: scheduleHudSync });
  } else {
    gsap.set(el, vars);
    scheduleHudSync();
  }
}

function updateHudPosition() {
  hudSyncRaf = 0;
  if (!hud || !selectedEl || !document.body.contains(selectedEl)) {
    if (hud) hud.hidden = true;
    return;
  }
  const rect = selectedEl.getBoundingClientRect();
  if (rect.width < 4 || rect.height < 4) {
    hud.hidden = true;
    return;
  }
  const st = stateMap.get(selectedEl);
  hud.hidden = false;
  hud.style.left = `${rect.left - 6}px`;
  hud.style.top = `${rect.top - 6}px`;
  hud.style.width = `${rect.width + 12}px`;
  hud.style.height = `${rect.height + 12}px`;

  if (hudReadout && st) {
    hudReadout.textContent = `${Math.round(st.rot)}° · ${st.scale.toFixed(2)}×`;
  }
  if (hudPinBtn && st) {
    hudPinBtn.classList.toggle('is-on', st.pinned);
    hudPinBtn.textContent = st.pinned ? '📌 已钉屏' : '📌 钉屏';
  }
  if (hudFlipCardBtn) {
    hudFlipCardBtn.hidden = !selectedEl.hasAttribute('data-flip-card');
  }
  if (hudDeleteBtn) {
    hudDeleteBtn.hidden = !selectedEl.classList.contains('spawned-toy');
  }
}

function scheduleHudSync() {
  if (!hudSyncRaf) {
    hudSyncRaf = requestAnimationFrame(updateHudPosition);
  }
}

function selectElement(el) {
  if (selectedEl && selectedEl !== el) {
    selectedEl.classList.remove('is-selected-toy');
  }
  selectedEl = el || null;
  if (!selectedEl) {
    if (hud) hud.hidden = true;
    return;
  }
  selectedEl.classList.add('is-selected-toy');
  scheduleHudSync();
}

function togglePinElement(el) {
  const st = stateMap.get(el);
  if (!st || el.classList.contains('spawned-toy')) {
    // Spawned toys are already fixed on viewport; toggle visual highlight
    if (st && el.classList.contains('spawned-toy')) {
      st.pinned = !st.pinned;
      scheduleHudSync();
    }
    return;
  }

  const rect = el.getBoundingClientRect();
  if (!st.pinned) {
    st.origParent = el.parentElement;
    st.origNext = el.nextSibling;
    st.origInlineCss = el.getAttribute('style') || '';
    st.pinned = true;

    // Move into fixed spawnLayer at the exact current viewport coordinates
    el.style.position = 'fixed';
    el.style.left = `${rect.left}px`;
    el.style.top = `${rect.top}px`;
    el.style.right = 'auto';
    el.style.bottom = 'auto';
    el.style.width = `${rect.width}px`;
    el.style.margin = '0';
    st.x = 0;
    st.y = 0;
    spawnLayer?.appendChild(el);
    applyTransform(el, st, false);
    if (st.drag && spawnLayer) {
      st.drag.applyBounds(spawnLayer);
    }
  } else {
    st.pinned = false;
    if (st.origParent) {
      if (st.origNext && st.origNext.parentElement === st.origParent) {
        st.origParent.insertBefore(el, st.origNext);
      } else {
        st.origParent.appendChild(el);
      }
    }
    el.setAttribute('style', st.origInlineCss || '');
    st.x = 0;
    st.y = 0;
    applyTransform(el, st, true);
    st.drag?.update?.(true);
  }
  scheduleHudSync();
}

function resetElement(el) {
  const st = stateMap.get(el);
  if (!st) return;
  if (st.pinned && !el.classList.contains('spawned-toy')) {
    togglePinElement(el);
  }
  st.x = 0;
  st.y = 0;
  st.scale = 1;
  st.rot = st.initRot;
  st.flipX = 1;
  el.dataset.userDragged = 'false';
  if (el.hasAttribute('data-flip-card')) {
    el.setAttribute('data-flipped', 'false');
  }
  applyTransform(el, st, true);
}

function registerToyDraggable(el, opts = {}) {
  if (!el || registeredEls.has(el)) return;
  registeredEls.add(el);

  const initRot = opts.initRot ?? getInitRotation(el);
  const initZ = Number(getComputedStyle(el).zIndex) || 32;
  const st = {
    x: 0,
    y: 0,
    scale: 1,
    rot: initRot,
    initRot,
    flipX: 1,
    z: Math.max(initZ, 30),
    pinned: Boolean(opts.pinned),
    drag: null,
  };
  stateMap.set(el, st);

  const isFree =
    opts.freeBounds ||
    el.classList.contains('popout-prop') ||
    el.classList.contains('micro-inset') ||
    el.classList.contains('spawned-toy');

  const bounds = el.classList.contains('spawned-toy')
    ? spawnLayer || mainBounds
    : isFree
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
    bounds,
    edgeResistance: 0.82,
    minimumMovement: 4,
    zIndexBoost: false,
    allowNativeTouchScrolling: false,
    dragClickables: false,
    clickableTest(target) {
      return Boolean(target?.closest?.('button, a, input, [data-flip-toggle], [data-open-recruiter]'));
    },
    onPress(e) {
      e?.stopPropagation?.();
      if (el._flyTween) {
        el._flyTween.scrollTrigger?.kill();
        el._flyTween.kill();
        el._flyTween = null;
      }
      gsap.killTweensOf(el, 'x,y');
      el.dataset.userDragged = 'true';
      el.classList.add('is-dragging');
      if (selectedEl === el) scheduleHudSync();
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
      st.x = this.x;
      st.y = this.y;
      if (selectedEl === el) scheduleHudSync();
    },
    onRelease() {
      el.classList.remove('is-dragging');
      st.x = this.x;
      st.y = this.y;
      if (!this.isDragging) {
        if (selectedEl === el) scheduleHudSync();
        return;
      }
      const slideX = Math.max(-42, Math.min(42, vx * 95));
      const slideY = Math.max(-42, Math.min(42, vy * 95));
      st.x = this.x + slideX;
      st.y = this.y + slideY;
      gsap.to(el, {
        x: st.x,
        y: st.y,
        duration: 0.38,
        ease: 'power3.out',
        onUpdate: () => {
          if (selectedEl === el) scheduleHudSync();
        },
      });
    },
  });

  st.drag = drag;
  if (isMobile() && !el.classList.contains('spawned-toy')) {
    drag.disable();
  }

  // 单击只保留纯粹拖拽不弹编辑框；双击唤出自由变换编辑框（旋转 / 缩放 / 翻转 / 钉屏 / 还原）
  el.addEventListener('dblclick', (e) => {
    if (e.target instanceof Element && e.target.closest('button, a, input')) return;
    e.stopPropagation();
    selectElement(selectedEl === el ? null : el);
  });

  // Shift+Wheel rotates, Alt+Wheel scales when selected
  el.addEventListener(
    'wheel',
    (e) => {
      if (selectedEl !== el) return;
      if (!e.shiftKey && !e.altKey) return;
      e.preventDefault();
      if (e.shiftKey) {
        st.rot += e.deltaY > 0 ? 6 : -6;
      } else if (e.altKey) {
        st.scale = Math.max(0.45, Math.min(2.3, st.scale + (e.deltaY > 0 ? -0.08 : 0.08)));
      }
      applyTransform(el, st, false);
    },
    { passive: false },
  );
}

/* ---------------------------------------------------------
   1. 通用操控 HUD（旋转柄 / 缩放柄 / 置顶下沉翻转钉屏复位删除）
   --------------------------------------------------------- */
function setupTransformHud() {
  // Handle Scale drag
  hudScale?.addEventListener('pointerdown', (e) => {
    if (!selectedEl) return;
    e.preventDefault();
    e.stopPropagation();
    const el = selectedEl;
    const st = stateMap.get(el);
    if (!st) return;

    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const startDist = Math.max(20, Math.hypot(e.clientX - cx, e.clientY - cy));
    const startScale = st.scale;

    const onMove = (ev) => {
      const dist = Math.hypot(ev.clientX - cx, ev.clientY - cy);
      st.scale = Math.max(0.45, Math.min(2.4, startScale * (dist / startDist)));
      applyTransform(el, st, false);
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  });

  // Handle Rotate drag with magnetic 15deg snap
  hudRotate?.addEventListener('pointerdown', (e) => {
    if (!selectedEl) return;
    e.preventDefault();
    e.stopPropagation();
    const el = selectedEl;
    const st = stateMap.get(el);
    if (!st) return;

    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const startAngle = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
    const startRot = st.rot;

    const onMove = (ev) => {
      const curAngle = (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI;
      let next = startRot + (curAngle - startAngle);
      // Gentle magnetic snap near multiples of 15deg
      const nearest15 = Math.round(next / 15) * 15;
      if (Math.abs(next - nearest15) < 3.2) next = nearest15;
      st.rot = next;
      applyTransform(el, st, false);
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  });

  // Toolbar buttons
  hud?.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-hud-act]') : null;
    if (!btn || !selectedEl) return;
    e.stopPropagation();
    const act = btn.getAttribute('data-hud-act');
    const st = stateMap.get(selectedEl);
    if (!st) return;

    switch (act) {
      case 'scale-up':
        st.scale = Math.min(2.4, +(st.scale + 0.15).toFixed(2));
        applyTransform(selectedEl, st, true);
        break;
      case 'scale-down':
        st.scale = Math.max(0.45, +(st.scale - 0.15).toFixed(2));
        applyTransform(selectedEl, st, true);
        break;
      case 'flip-h':
        st.flipX *= -1;
        applyTransform(selectedEl, st, true);
        break;
      case 'pin':
        togglePinElement(selectedEl);
        break;
      case 'flip-card': {
        const flipped = selectedEl.getAttribute('data-flipped') === 'true';
        selectedEl.setAttribute('data-flipped', flipped ? 'false' : 'true');
        break;
      }
      case 'reset':
        resetElement(selectedEl);
        break;
      case 'delete':
        if (selectedEl.classList.contains('spawned-toy')) {
          const dead = selectedEl;
          selectElement(null);
          registeredEls.delete(dead);
          dead.remove();
        }
        break;
    }
  });

  // Deselect on background click or Escape
  document.addEventListener('click', (e) => {
    if (!selectedEl) return;
    if (e.target instanceof Element && (e.target.closest('[data-toy-hud]') || e.target.closest('[data-toy-drawer]'))) {
      return;
    }
    selectElement(null);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') selectElement(null);
  });

  window.addEventListener('scroll', scheduleHudSync, { passive: true });
  window.addEventListener('resize', () => {
    const mobile = isMobile();
    registeredEls.forEach((el) => {
      const st = stateMap.get(el);
      if (!st?.drag || el.classList.contains('spawned-toy')) return;
      mobile ? st.drag.disable() : st.drag.enable();
    });
    scheduleHudSync();
  });
}

/* ---------------------------------------------------------
   2. 画中画 3D 翻面按钮监听
   --------------------------------------------------------- */
function setupFlipCards() {
  document.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-flip-toggle]') : null;
    if (!btn) return;
    e.stopPropagation();
    const card = btn.closest('[data-flip-card]');
    if (!card) return;
    const flipped = card.getAttribute('data-flipped') === 'true';
    card.setAttribute('data-flipped', flipped ? 'false' : 'true');
  });
}

/* ---------------------------------------------------------
   3. 可拖动 2D 显影透视镜（X-Ray / Mindscape Lens · 兼容未来视频/动图）
   --------------------------------------------------------- */
function setupXrayLens() {
  const lens = document.querySelector('[data-xray-lens]');
  const dockBtn = document.querySelector('[data-dock-xray]');
  const closeBtn = lens?.querySelector('[data-xray-close]');
  const resizeBtn = lens?.querySelector('[data-xray-resize]');
  const tagEl = lens?.querySelector('[data-xray-tag]');
  const thoughtEl = lens?.querySelector('[data-xray-thought]');
  if (!lens || !dockBtn) return;

  let notes = {};
  try {
    notes = JSON.parse(lens.getAttribute('data-xray-notes') || '{}');
  } catch {
    notes = {};
  }

  const probeUnderLens = () => {
    if (lens.hidden) return;
    const r = lens.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const stack = document.elementsFromPoint(cx, cy);

    let key = '';
    for (const node of stack) {
      if (node === lens || lens.contains(node)) continue;
      const stage = node.closest?.('[data-gaze-stage], #mindscape-cinema, #desk-explore');
      if (stage) {
        const g = stage.getAttribute('data-gaze-stage');
        if (g) key = g;
        else if (stage.id === 'mindscape-cinema') key = 'mindscape';
        else if (stage.id === 'desk-explore') key = 'desk';
        if (key) break;
      }
    }

    const found = notes[key];
    if (found && tagEl && thoughtEl) {
      tagEl.textContent = found.tag;
      thoughtEl.textContent = found.thought;
    }
  };

  const setOpen = (open) => {
    lens.hidden = !open;
    dockBtn.setAttribute('aria-pressed', open ? 'true' : 'false');
    if (open) {
      probeUnderLens();
      if (!reduced) {
        gsap.fromTo(lens, { scale: 0.86, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(1.6)' });
      }
    }
  };

  dockBtn.addEventListener('click', () => setOpen(lens.hidden));
  closeBtn?.addEventListener('click', () => setOpen(false));

  Draggable.create(lens, {
    type: 'x,y',
    bounds: spawnLayer || mainBounds,
    edgeResistance: 0.85,
    clickableTest(target) {
      return Boolean(target?.closest?.('button'));
    },
    onDrag: probeUnderLens,
    onRelease: probeUnderLens,
  });

  // Resize handle
  resizeBtn?.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const startW = lens.offsetWidth;
    const startH = lens.offsetHeight;

    const onMove = (ev) => {
      lens.style.width = `${Math.max(240, Math.min(680, startW + (ev.clientX - startX)))}px`;
      lens.style.height = `${Math.max(170, Math.min(480, startH + (ev.clientY - startY)))}px`;
      probeUnderLens();
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  });

  window.addEventListener('scroll', probeUnderLens, { passive: true });
}

/* ---------------------------------------------------------
   4. 贴纸抽屉盒（Sticker Toybox）+ 本地导入贴纸 / 自定义背景 + 全局复位
   --------------------------------------------------------- */
function setupToyboxDrawer() {
  const drawer = document.querySelector('[data-toy-drawer]');
  const dockBtn = document.querySelector('[data-dock-toybox]');
  const closeBtn = drawer?.querySelector('[data-drawer-close]');
  const resetAllBtn = document.querySelector('[data-dock-reset]');
  const importStickerInput = document.querySelector('[data-import-sticker]');
  const importBgInput = document.querySelector('[data-import-bg]');
  const clearBgBtn = document.querySelector('[data-clear-bg]');
  const bgLayer = document.querySelector('[data-custom-backdrop]');
  const bgImg = document.querySelector('[data-custom-backdrop-img]');
  const bgOpacityWrap = document.querySelector('[data-bg-opacity-wrap]');
  const bgOpacityInput = document.querySelector('[data-bg-opacity]');

  const toggleDrawer = (open) => {
    if (!drawer || !dockBtn) return;
    drawer.hidden = !open;
    dockBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  };

  dockBtn?.addEventListener('click', () => toggleDrawer(drawer?.hidden));
  closeBtn?.addEventListener('click', () => toggleDrawer(false));

  const spawnToy = ({ kind, src, text, tone = 'lime', label = '贴纸' }) => {
    if (!spawnLayer) return;
    const node = document.createElement('div');
    node.className =
      kind === 'prop'
        ? 'spawned-toy spawned-toy--prop'
        : `spawned-toy spawned-toy--badge spawned-toy--${tone}`;
    node.setAttribute('data-spawned-kind', kind);

    if (kind === 'prop' && src) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = label;
      img.draggable = false;
      node.appendChild(img);
    } else {
      node.textContent = text || label;
    }

    const jitterX = (Math.random() - 0.5) * 140;
    const jitterY = (Math.random() - 0.5) * 100;
    const rot = Math.round((Math.random() - 0.5) * 20);
    node.style.left = `${Math.round(window.innerWidth * 0.5 - 70 + jitterX)}px`;
    node.style.top = `${Math.round(window.innerHeight * 0.44 - 40 + jitterY)}px`;

    spawnLayer.appendChild(node);
    registerToyDraggable(node, { initRot: rot, pinned: true, freeBounds: true });
    const st = stateMap.get(node);
    if (st) applyTransform(node, st, false);

    if (!reduced) {
      gsap.fromTo(node, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power2.out' });
    }
  };

  drawer?.querySelectorAll('[data-spawn-kind]').forEach((btn) => {
    btn.addEventListener('click', () => {
      spawnToy({
        kind: btn.getAttribute('data-spawn-kind') || 'badge',
        label: btn.getAttribute('data-spawn-label') || '贴纸',
        src: btn.getAttribute('data-spawn-src') || undefined,
        text: btn.getAttribute('data-spawn-text') || undefined,
        tone: btn.getAttribute('data-spawn-tone') || 'lime',
      });
    });
  });

  // 导入本地图片作贴纸
  importStickerInput?.addEventListener('change', (e) => {
    const file = e.target?.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    spawnToy({ kind: 'prop', src: url, label: file.name });
    e.target.value = '';
  });

  // 导入本地图片作自定义背景
  importBgInput?.addEventListener('change', (e) => {
    const file = e.target?.files?.[0];
    if (!file || !bgLayer || !bgImg) return;
    const url = URL.createObjectURL(file);
    bgImg.src = url;
    bgLayer.hidden = false;
    if (clearBgBtn) clearBgBtn.hidden = false;
    if (bgOpacityWrap) bgOpacityWrap.hidden = false;
    e.target.value = '';
  });

  bgOpacityInput?.addEventListener('input', (e) => {
    if (!bgLayer) return;
    bgLayer.style.opacity = String(Number(e.target.value) / 100);
  });

  const clearCustomBg = () => {
    if (bgLayer) bgLayer.hidden = true;
    if (bgImg) bgImg.removeAttribute('src');
    if (clearBgBtn) clearBgBtn.hidden = true;
    if (bgOpacityWrap) bgOpacityWrap.hidden = true;
  };
  clearBgBtn?.addEventListener('click', clearCustomBg);

  // 全局一键复位
  resetAllBtn?.addEventListener('click', () => {
    selectElement(null);
    [...registeredEls].forEach((el) => {
      if (el.classList.contains('spawned-toy')) {
        registeredEls.delete(el);
        el.remove();
      } else {
        resetElement(el);
      }
    });
    clearCustomBg();
  });
}

/* ---------------------------------------------------------
   5. SNAP ZINE 拍立得纪念卡片合成导出（零依赖离线 Canvas 合图）
   --------------------------------------------------------- */
function setupSnapZine() {
  const dockSnap = document.querySelector('[data-dock-snap]');
  const modal = document.querySelector('[data-snap-modal]');
  const canvas = document.querySelector('[data-snap-canvas]');
  const captionInput = document.querySelector('[data-snap-caption]');
  const rerenderBtn = document.querySelector('[data-snap-rerender]');
  const downloadLink = document.querySelector('[data-snap-download]');
  if (!dockSnap || !modal || !canvas) return;

  const renderPolaroid = () => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const padX = 44;
    const padTop = 44;
    const frameW = W - padX * 2;
    const frameH = H - 180;

    // 1. Polaroid off-white card base
    ctx.fillStyle = '#FAF8F3';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, W - 6, H - 6);

    // 2. Inner viewport comic paper canvas
    ctx.save();
    ctx.beginPath();
    ctx.rect(padX, padTop, frameW, frameH);
    ctx.clip();

    ctx.fillStyle = '#ECEEEF';
    ctx.fillRect(padX, padTop, frameW, frameH);

    // Halftone dot texture
    ctx.fillStyle = 'rgba(20, 21, 24, 0.06)';
    for (let x = padX; x < padX + frameW; x += 16) {
      for (let y = padTop; y < padTop + frameH; y += 16) {
        ctx.beginPath();
        ctx.arc(x, y, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const sx = frameW / vw;
    const sy = frameH / vh;

    // Custom backdrop if active
    const bgLayer = document.querySelector('[data-custom-backdrop]');
    const bgImg = document.querySelector('[data-custom-backdrop-img]');
    if (bgLayer && !bgLayer.hidden && bgImg?.complete && bgImg.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = Number(getComputedStyle(bgLayer).opacity || 0.45);
      ctx.drawImage(bgImg, padX, padTop, frameW, frameH);
      ctx.restore();
    }

    // Collect visible comic images, props, spawned toys, and cards
    const drawItems = [];
    const pushIfVisible = (el, priority) => {
      const r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) return;
      if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) return;
      if (getComputedStyle(el).visibility === 'hidden' || Number(getComputedStyle(el).opacity) < 0.05) return;
      const z = Number(getComputedStyle(el).zIndex) || 0;
      drawItems.push({ el, r, order: priority * 1000 + z });
    };

    document
      .querySelectorAll('.hero-bg, .hero-fg, .panel-bg-photo, .pack-bg-img, .ms-portrait-img')
      .forEach((el) => pushIfVisible(el, 1));
    document.querySelectorAll('[data-storyboard-slot]').forEach((el) => pushIfVisible(el, 2));
    document.querySelectorAll('.micro-inset').forEach((el) => pushIfVisible(el, 4));
    document.querySelectorAll('.popout-prop').forEach((el) => pushIfVisible(el, 5));
    document
      .querySelectorAll('.narrative-pill, .sheet-caption-bar, .panel-footnote, .spawned-toy')
      .forEach((el) => pushIfVisible(el, 6));

    drawItems.sort((a, b) => a.order - b.order);

    for (const { el, r } of drawItems) {
      const dx = padX + r.left * sx;
      const dy = padTop + r.top * sy;
      const dw = r.width * sx;
      const dh = r.height * sy;

      // Draw images (panel photos, transparent props, spawned image stickers)
      const img = el.tagName === 'IMG' ? el : el.classList.contains('spawned-toy--prop') ? el.querySelector('img') : null;
      if (img && img.complete && img.naturalWidth > 0) {
        const st = stateMap.get(el);
        ctx.save();
        ctx.translate(dx + dw / 2, dy + dh / 2);
        if (st?.rot) ctx.rotate((st.rot * Math.PI) / 180);
        if (st?.flipX === -1) ctx.scale(-1, 1);
        try {
          ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
        } catch {
          // ignore tainted image
        }
        ctx.restore();
        continue;
      }

      // Draw Storyboard blueprint slots cleanly
      if (el.hasAttribute('data-storyboard-slot')) {
        ctx.save();
        ctx.fillStyle = '#E8EDF3';
        ctx.fillRect(dx, dy, dw, dh);
        ctx.strokeStyle = '#18181B';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(dx, dy, dw, dh);
        ctx.fillStyle = '#2255E8';
        ctx.font = 'bold 14px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(el.getAttribute('data-storyboard-slot') || 'SLOT', dx + dw / 2, dy + dh / 2);
        ctx.restore();
        continue;
      }

      // Draw Micro-inset cards / captions / spawned badges
      if (
        el.classList.contains('micro-inset') ||
        el.classList.contains('narrative-pill') ||
        el.classList.contains('sheet-caption-bar') ||
        el.classList.contains('spawned-toy--badge')
      ) {
        const st = stateMap.get(el);
        ctx.save();
        ctx.translate(dx + dw / 2, dy + dh / 2);
        if (st?.rot) ctx.rotate((st.rot * Math.PI) / 180);
        const bg = el.classList.contains('spawned-toy--alert')
          ? '#E84D3D'
          : el.classList.contains('spawned-toy--cobalt')
            ? '#3B6EE8'
            : el.classList.contains('spawned-toy--lime')
              ? '#D2F400'
              : '#FFFFFF';
        ctx.fillStyle = bg;
        ctx.fillRect(-dw / 2, -dh / 2, dw, dh);
        ctx.strokeStyle = '#18181B';
        ctx.lineWidth = 3;
        ctx.strokeRect(-dw / 2, -dh / 2, dw, dh);
        ctx.fillStyle = bg === '#E84D3D' || bg === '#3B6EE8' ? '#FFFFFF' : '#18181B';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const txt = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 26);
        ctx.fillText(txt, 0, 0, Math.max(40, dw - 14));
        ctx.restore();
      }
    }

    // Inner Polaroid frame stroke
    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = 4;
    ctx.strokeRect(padX, padTop, frameW, frameH);
    ctx.restore();

    // 3. Polaroid Footer Signature & Stamp
    const footerY = padTop + frameH + 62;
    ctx.fillStyle = '#18181B';
    ctx.font = '900 28px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(captionInput?.value || 'YUBAI. · 13:14 INTERVIEW', padX, footerY);

    ctx.fillStyle = '#3B6EE8';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('ISSUE #01 // INTERACTIVE COMIC ZINE', padX, footerY + 34);

    // Acid-lime stamp pill on bottom right
    const stampW = 190;
    const stampH = 42;
    const stampX = W - padX - stampW;
    const stampY = footerY - 26;
    ctx.fillStyle = '#D2F400';
    ctx.fillRect(stampX, stampY, stampW, stampH);
    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = 3;
    ctx.strokeRect(stampX, stampY, stampW, stampH);
    ctx.fillStyle = '#18181B';
    ctx.font = '900 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('13:14 // SNAP!', stampX + stampW / 2, stampY + 27);

    if (downloadLink) {
      downloadLink.href = canvas.toDataURL('image/png');
    }
  };

  dockSnap.addEventListener('click', () => {
    // Hide transform HUD during capture so borders stay crisp
    selectElement(null);
    renderPolaroid();
    modal.hidden = false;
  });

  rerenderBtn?.addEventListener('click', renderPolaroid);
  captionInput?.addEventListener('input', renderPolaroid);

  modal.querySelectorAll('[data-snap-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modal.hidden = true;
    });
  });
}

/* ---------------------------------------------------------
   Init all Toybox systems
   --------------------------------------------------------- */
function initComicToybox() {
  document.querySelectorAll(DRAGGABLE_SELECTOR).forEach((el) => registerToyDraggable(el));
  setupTransformHud();
  setupFlipCards();
  setupXrayLens();
  setupToyboxDrawer();
  setupSnapZine();
}

initComicToybox();
