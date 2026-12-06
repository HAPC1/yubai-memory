import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fineDesktop = window.matchMedia('(pointer: fine) and (min-width: 768px)');

function setupPinFreezePills() {
  const pills = [...document.querySelectorAll('[data-narrative-pill][data-reveal-trigger="pin-freeze"]')];
  if (pills.length === 0) return;

  if (reduced) {
    pills.forEach((pill) => pill.classList.add('is-revealed'));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
        }
      }
    },
    { threshold: 0.35 },
  );

  pills.forEach((pill) => io.observe(pill));
}

function setupStageGaze() {
  if (reduced) return;

  const qOpts = { duration: 0.65, ease: 'power3.out' };
  const arts = [...document.querySelectorAll('[data-gaze-art]')].map((el) => ({
    depth: Number(el.getAttribute('data-gaze-depth') || '1'),
    x: gsap.quickTo(el, 'x', qOpts),
    y: gsap.quickTo(el, 'y', qOpts),
  }));

  const resetAll = () => {
    arts.forEach((m) => (m.x(0), m.y(0)));
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      if (!fineDesktop.matches || e.pointerType !== 'mouse') return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      arts.forEach((m) => {
        m.x(-nx * 18 * m.depth);
        m.y(-ny * 12 * m.depth);
      });
    },
    { passive: true },
  );

  document.addEventListener('pointerleave', resetAll);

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

  // 触屏/移动端等价交互：用居中视口带 IntersectionObserver 自动高亮当前正在阅读的漫画分镜框
  if (!fineDesktop.matches) {
    const touchPanels = [...document.querySelectorAll('[data-gaze-panel]')];
    if (touchPanels.length > 0) {
      const focusIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            entry.target.classList.toggle('is-touch-focused', entry.isIntersecting);
          });
        },
        { rootMargin: '-24% 0px -24% 0px', threshold: 0.15 },
      );
      touchPanels.forEach((p) => focusIo.observe(p));
    }
  }
}

function setupSkillLightScan() {
  const cards = [...document.querySelectorAll('[data-skill-slot]')];
  if (cards.length === 0) return;

  if (reduced) {
    cards.forEach((card) => card.classList.add('is-lit'));
    return;
  }

  cards.forEach((card) => {
    ScrollTrigger.create({
      trigger: card,
      start: 'top 68%',
      end: 'bottom 32%',
      toggleClass: 'is-lit',
    });
  });
}

function setupActNavigation() {
  const navLinks = [...document.querySelectorAll('[data-act-nav-link]')];
  if (navLinks.length === 0) return;

  document.querySelectorAll('[data-stage-section]').forEach((sec) => {
    const id = sec.getAttribute('id');
    if (!id) return;
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 52%',
      end: 'bottom 52%',
      onEnter: () => setActive(id),
      onEnterBack: () => setActive(id),
    });
  });

  function setActive(id) {
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
    });
  }
}

setupPinFreezePills();
setupStageGaze();
setupSkillLightScan();
setupActNavigation();
