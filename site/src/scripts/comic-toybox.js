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
    hudPinBtn.textContent = st.pinned ? '已钉屏' : '钉屏';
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
   3. 贴纸抽屉盒（Sticker Toybox）+ 本地导入贴纸 / 自定义背景 + 全局复位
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
  const objectUrls = new Set();
  let bgObjectUrl = null;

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
    objectUrls.add(url);
    spawnToy({ kind: 'prop', src: url, label: file.name });
    e.target.value = '';
  });

  // 导入本地图片作自定义背景
  importBgInput?.addEventListener('change', (e) => {
    const file = e.target?.files?.[0];
    if (!file || !bgLayer || !bgImg) return;
    if (bgObjectUrl) URL.revokeObjectURL(bgObjectUrl);
    bgObjectUrl = URL.createObjectURL(file);
    bgImg.src = bgObjectUrl;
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
    if (bgObjectUrl) {
      URL.revokeObjectURL(bgObjectUrl);
      bgObjectUrl = null;
    }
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
    objectUrls.forEach((u) => URL.revokeObjectURL(u));
    objectUrls.clear();
    clearCustomBg();
  });
}

/* ---------------------------------------------------------
   Init all Toybox systems
   --------------------------------------------------------- */
function initComicToybox() {
  document.querySelectorAll(DRAGGABLE_SELECTOR).forEach((el) => registerToyDraggable(el));
  setupTransformHud();
  setupFlipCards();
  setupToyboxDrawer();
}

initComicToybox();
