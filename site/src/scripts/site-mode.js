import { gsap } from 'gsap';

/**
 * YUBAI. 全站统一双模式与顶栏导航控制器
 * - 统一托管 STORY ↔ RECRUITER 切换（故事页为原地 Overlay 保留进度；/recruiter 独立页为双向路由切换）
 * - 统一托管顶栏滚动隐退与顶部悬停唤出（兼容 window 与 .rc-scroll 双滚动容器）
 * - 统一托管跨模式跳转（[data-open-recruiter]、[data-nav-action]、yubai:open-recruiter）
 * - 统一托管键盘无障碍（Esc 逐层关闭：抽屉 → 简历浮层 → 彩蛋气泡；Tab 焦点锁）
 */

const STORY_PATH_KEY = 'yubai:last-story-path';
const DEFAULT_STORY_PATH = '/';

// 兼容历史旧锚点与新 6 格目录 / 右侧抽屉 / 3D 魔方的统一目标路由表
const TARGET_MAP = {
  top: { type: 'scroll', id: 'recruiter-top' },
  'recruiter-top': { type: 'scroll', id: 'recruiter-top' },
  skills: { type: 'scroll', id: 'recruiter-strengths-intro' },
  strengths: { type: 'scroll', id: 'recruiter-strengths-intro' },
  'strengths-intro': { type: 'scroll', id: 'recruiter-strengths-intro' },
  'recruiter-skills': { type: 'scroll', id: 'recruiter-strengths-intro' },
  'recruiter-strengths-intro': { type: 'scroll', id: 'recruiter-strengths-intro' },
  projects: { type: 'timeline', kind: 'project', id: 'recruiter-experience-hub' },
  'recruiter-projects': { type: 'timeline', kind: 'project', id: 'recruiter-experience-hub' },
  'recruiter-experience-hub': { type: 'scroll', id: 'recruiter-experience-hub' },
  intern: { type: 'timeline', kind: 'internship', id: 'recruiter-experience-hub' },
  internship: { type: 'timeline', kind: 'internship', id: 'recruiter-experience-hub' },
  'recruiter-intern': { type: 'timeline', kind: 'internship', id: 'recruiter-experience-hub' },
  'recruiter-internship': { type: 'timeline', kind: 'internship', id: 'recruiter-experience-hub' },
  edu: { type: 'scroll', id: 'recruiter-education' },
  education: { type: 'scroll', id: 'recruiter-education' },
  'recruiter-edu': { type: 'scroll', id: 'recruiter-education' },
  'recruiter-education': { type: 'scroll', id: 'recruiter-education' },
  campus: { type: 'timeline', kind: 'campus', id: 'recruiter-experience-hub' },
  'recruiter-campus': { type: 'timeline', kind: 'campus', id: 'recruiter-experience-hub' },
  about: { type: 'scroll', id: 'recruiter-self-review' },
  summary: { type: 'scroll', id: 'recruiter-self-review' },
  'recruiter-about': { type: 'scroll', id: 'recruiter-self-review' },
  'recruiter-self-review': { type: 'scroll', id: 'recruiter-self-review' },
  contact: { type: 'drawer', key: 'contact' },
  'recruiter-contact': { type: 'drawer', key: 'contact' },
};

function normalizeTarget(raw) {
  if (!raw || typeof raw !== 'string') return { type: 'scroll', id: 'recruiter-top' };
  const key = raw.trim().replace(/^#/, '').toLowerCase();
  if (TARGET_MAP[key]) return TARGET_MAP[key];
  return { type: 'scroll', id: key.startsWith('recruiter-') ? key : `recruiter-${key}` };
}

function isStoryPathname(pathname) {
  return pathname === '/' || pathname.startsWith('/comic-proto') || pathname.startsWith('/story');
}

function getReturnStoryHref(fallbackHref) {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromParam = params.get('from');
    if (fromParam && fromParam.startsWith('/') && isStoryPathname(fromParam)) {
      return fromParam;
    }
    if (document.referrer) {
      const ref = new URL(document.referrer);
      if (ref.origin === window.location.origin && isStoryPathname(ref.pathname)) {
        return ref.pathname;
      }
    }
    const saved = window.sessionStorage.getItem(STORY_PATH_KEY);
    if (saved && isStoryPathname(saved)) {
      return saved;
    }
  } catch {
    // ignore storage/URL errors
  }
  return fallbackHref || DEFAULT_STORY_PATH;
}

export function initSiteMode() {
  if (window.__YUBAI_SITE_MODE_READY__) return;
  window.__YUBAI_SITE_MODE_READY__ = true;

  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = document.querySelector('[data-nav]');
  const toggle = document.querySelector('[data-mode-toggle]');
  const overlay = document.querySelector('[data-recruiter]');
  const overlayScroll = overlay?.querySelector('[data-recruiter-scroll]');
  const isStandaloneRecruiter = Boolean(
    nav?.dataset.navMode === 'recruiter' || overlay?.classList.contains('is-standalone'),
  );
  const defaultStoryHref = nav?.dataset.storyHref || DEFAULT_STORY_PATH;

  // 记录最近访问的 Story 路由，供独立 /recruiter 精准返回
  if (!isStandaloneRecruiter && isStoryPathname(window.location.pathname)) {
    try {
      window.sessionStorage.setItem(STORY_PATH_KEY, window.location.pathname);
    } catch {
      // ignore storage errors
    }
  }

  let savedScroll = 0;
  let lastFocus = null;

  const focusablesIn = (el) =>
    [...el.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(
      (n) => !n.hasAttribute('hidden') && n.offsetParent !== null,
    );

  function syncNavRecedeClasses(receded) {
    if (!nav) return;
    nav.classList.toggle('is-receded', receded);
    root.classList.toggle('is-nav-receded', receded);
  }

  function scrollRecruiterTo(id) {
    if (!overlay) return;
    const target = document.getElementById(id) || overlay.querySelector(`#${id}`);
    if (id === 'recruiter-top' || !target) {
      if (!isStandaloneRecruiter && overlayScroll) {
        overlayScroll.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      }
      return;
    }

    if (!isStandaloneRecruiter && overlayScroll) {
      const top =
        target.getBoundingClientRect().top -
        overlayScroll.getBoundingClientRect().top +
        overlayScroll.scrollTop -
        16;
      overlayScroll.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
    } else {
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function applyRecruiterTarget(rawTarget) {
    if (!rawTarget) return;
    const resolved = normalizeTarget(rawTarget);
    if (resolved.type === 'drawer') {
      scrollRecruiterTo('recruiter-top');
      window.dispatchEvent(new CustomEvent('yubai:recruiter-drawer', { detail: { key: resolved.key } }));
    } else if (resolved.type === 'timeline') {
      window.dispatchEvent(new CustomEvent('yubai:recruiter-drawer', { detail: { close: true } }));
      window.dispatchEvent(new CustomEvent('yubai:timeline-jump', { detail: { kind: resolved.kind } }));
    } else {
      window.dispatchEvent(new CustomEvent('yubai:recruiter-drawer', { detail: { close: true } }));
      scrollRecruiterTo(resolved.id);
    }
  }

  function openRecruiter(rawTarget) {
    if (!overlay) {
      const query = rawTarget ? `?target=${encodeURIComponent(String(rawTarget).replace(/^#/, ''))}` : '';
      window.location.href = `/recruiter/${query}`;
      return;
    }

    if (isStandaloneRecruiter) {
      applyRecruiterTarget(rawTarget);
      return;
    }

    const alreadyOpen = !overlay.hidden;
    if (alreadyOpen) {
      applyRecruiterTarget(rawTarget);
      return;
    }

    savedScroll = window.scrollY;
    lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : toggle;
    window.dispatchEvent(new CustomEvent('yubai:close-eggs'));

    overlay.hidden = false;
    root.classList.add('is-recruiter');
    syncNavRecedeClasses(false);
    toggle?.setAttribute('aria-pressed', 'true');
    toggle?.setAttribute('aria-label', '返回 STORY 叙事视图');
    if (overlayScroll) overlayScroll.scrollTop = 0;

    if (!reduced) {
      gsap.killTweensOf(overlay);
      gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.34, ease: 'power2.out' });
    } else {
      overlay.style.opacity = '1';
    }

    requestAnimationFrame(() => {
      if (rawTarget) applyRecruiterTarget(rawTarget);
      overlay.querySelector('[data-recruiter-focus]')?.focus({ preventScroll: true });
    });
  }

  function closeRecruiter() {
    if (isStandaloneRecruiter) {
      window.location.href = getReturnStoryHref(defaultStoryHref);
      return;
    }
    if (!overlay || overlay.hidden) return;

    window.dispatchEvent(new CustomEvent('yubai:recruiter-drawer', { detail: { close: true } }));

    const finish = () => {
      overlay.hidden = true;
      root.classList.remove('is-recruiter', 'is-recruiter-dark', 'is-rc-drawer-open');
      toggle?.setAttribute('aria-pressed', 'false');
      toggle?.setAttribute('aria-label', '切换 RECRUITER 极速简历视图');
      window.scrollTo(0, savedScroll);
      updateNavRecede();
      (toggle ?? lastFocus)?.focus({ preventScroll: true });
    };

    if (reduced) {
      finish();
    } else {
      gsap.killTweensOf(overlay);
      gsap.to(overlay, { opacity: 0, duration: 0.24, ease: 'power2.in', onComplete: finish });
    }
  }

  function isRecruiterActive() {
    return isStandaloneRecruiter || Boolean(overlay && !overlay.hidden);
  }

  // ---------------------------------------------------------
  // 顶栏滚动隐退 & 顶部悬停唤出（双滚动容器自适应）
  // ---------------------------------------------------------
  let lastY = 0;
  let peek = false;

  function getActiveScrollY() {
    if (!isStandaloneRecruiter && overlay && !overlay.hidden && overlayScroll) {
      return overlayScroll.scrollTop;
    }
    return window.scrollY;
  }

  function updateNavRecede() {
    if (!nav) return;
    const y = getActiveScrollY();
    if (y <= 80) {
      syncNavRecedeClasses(false);
      peek = false;
    } else if (y < lastY - 6) {
      syncNavRecedeClasses(false);
    } else if (y > lastY + 6 && !peek) {
      syncNavRecedeClasses(true);
    }
    lastY = y;
  }

  window.addEventListener('scroll', updateNavRecede, { passive: true });
  overlayScroll?.addEventListener('scroll', updateNavRecede, { passive: true });

  document.addEventListener(
    'mousemove',
    (e) => {
      if (!nav || getActiveScrollY() <= 80) return;
      if (e.clientY <= 76) {
        peek = true;
        syncNavRecedeClasses(false);
      } else if (peek && e.clientY > 144) {
        peek = false;
        syncNavRecedeClasses(true);
      }
    },
    { passive: true },
  );

  // 初始化独立 /recruiter 页状态
  if (isStandaloneRecruiter) {
    root.classList.add('is-recruiter');
    toggle?.setAttribute('aria-pressed', 'true');
    toggle?.setAttribute('aria-label', '返回 STORY 叙事视图');

    // 支持 /recruiter/?target=projects 或 /recruiter/#recruiter-strengths-intro 深链
    const params = new URLSearchParams(window.location.search);
    const deepTarget = params.get('target') || window.location.hash;
    if (deepTarget) {
      requestAnimationFrame(() => applyRecruiterTarget(deepTarget));
    }
  } else {
    // 支持 /?mode=recruiter 或 /comic-proto/?mode=recruiter 深链
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'recruiter') {
      requestAnimationFrame(() => openRecruiter(params.get('target') || 'top'));
    }
  }
  updateNavRecede();

  // ---------------------------------------------------------
  // 交互事件绑定
  // ---------------------------------------------------------
  toggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isRecruiterActive()) closeRecruiter();
    else openRecruiter();
  });

  // 左上角 YUBAI. 品牌回顶（双模式统一生效）
  document.querySelector('[data-nav-top]')?.addEventListener('click', (e) => {
    e.preventDefault();
    if (isRecruiterActive()) {
      window.dispatchEvent(new CustomEvent('yubai:recruiter-drawer', { detail: { close: true } }));
      scrollRecruiterTo('recruiter-top');
    } else {
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    }
  });

  // 顶栏导航链接（STORY 模式链接 + RECRUITER 模式链接）
  document.querySelectorAll('[data-nav-action]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const action = link.getAttribute('data-nav-action');
      const target = link.getAttribute('data-nav-target') || link.getAttribute('href') || '';

      if (action === 'recruiter') {
        e.preventDefault();
        openRecruiter(target);
        return;
      }

      if (action === 'story') {
        e.preventDefault();
        if (isRecruiterActive()) {
          closeRecruiter();
          return;
        }
        const localTarget =
          document.querySelector('#next') ||
          document.querySelector('#shot-08') ||
          document.querySelector('main section');
        if (localTarget) {
          localTarget.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        } else {
          window.location.href = defaultStoryHref;
        }
        return;
      }

      if (action === 'scroll' && target.startsWith('#')) {
        const el = document.querySelector(target);
        if (el) {
          e.preventDefault();
          el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        }
      }
    });
  });

  // 全局事件与跨模式按钮（桌面物件 / 拾取文件 / 空屏引导 / 发展页 / Finale 闭环）
  window.addEventListener('yubai:open-recruiter', (e) => {
    const targetId = e?.detail?.targetId || e?.detail?.target;
    openRecruiter(targetId);
  });

  window.addEventListener('yubai:close-recruiter', () => {
    closeRecruiter();
  });

  document.addEventListener('click', (e) => {
    const targetEl = e.target instanceof Element ? e.target : null;
    if (!targetEl) return;

    const openBtn = targetEl.closest('[data-open-recruiter]');
    if (openBtn) {
      const section = openBtn.getAttribute('data-open-recruiter');
      openRecruiter(section || 'top');
      return;
    }

    const closeBtn = targetEl.closest('[data-recruiter-close]');
    if (closeBtn) {
      e.stopPropagation();
      closeRecruiter();
    }
  });

  // 浮层外侧背景点击关闭（仅浮层模式，且排除独立页）
  overlayScroll?.addEventListener('click', (e) => {
    if (!isStandaloneRecruiter && e.target === overlayScroll) {
      closeRecruiter();
    }
  });

  // 全局键盘层级：Esc（抽屉 -> 简历浮层 -> 彩蛋）+ 浮层 Tab 焦点锁
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const openDrawer = document.querySelector('[data-rc-drawer-root].is-open');
      if (openDrawer) {
        window.dispatchEvent(new CustomEvent('yubai:recruiter-drawer', { detail: { close: true } }));
        return;
      }
      const s3Theater = document.querySelector('[data-s3-theater]');
      if (s3Theater && s3Theater.getAttribute('data-s3-wing') && s3Theater.getAttribute('data-s3-wing') !== 'center') {
        window.dispatchEvent(new CustomEvent('yb-stage3-reset'));
        return;
      }
      if (!isStandaloneRecruiter && overlay && !overlay.hidden) {
        closeRecruiter();
        return;
      }
      window.dispatchEvent(new CustomEvent('yubai:close-eggs'));
      return;
    }

    if (e.key === 'Tab' && !isStandaloneRecruiter && overlay && !overlay.hidden) {
      const navItems = nav ? focusablesIn(nav) : [];
      const items = [...navItems, ...focusablesIn(overlay)].filter(Boolean);
      if (items.length === 0) return;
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
}

initSiteMode();
