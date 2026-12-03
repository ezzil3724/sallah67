/**
 * Depth 3D — shared 3D interaction layer for the theme.
 *
 *  - Tilt + glare on product cards and any [data-tilt] element (pointer devices only)
 *  - 3D scroll reveal for home blocks and cards
 *  - Hero 3D: ring carousel, layered parallax and floating showcase
 *  - 3D collection tiles (tilt via [data-tilt])
 *
 * Respects `prefers-reduced-motion` and the theme settings
 * (body classes `t3d-no-tilt`, `t3d-no-reveal`).
 */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const TILT_SELECTOR = '.s-product-card-entry, [data-tilt]';
const MAX_TILT = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--t3d-tilt')) || 10;

/* ---------------------------------------------------------------- tilt */
function initTilt() {
  if (reduceMotion || !finePointer || document.body.classList.contains('t3d-no-tilt')) return;

  let active = null;
  let frame = null;

  const reset = el => {
    el.style.removeProperty('--rx');
    el.style.removeProperty('--ry');
    el.style.removeProperty('--gx');
    el.style.removeProperty('--gy');
    el.classList.remove('is-tilting');
  };

  document.addEventListener('pointermove', e => {
    const el = e.target.closest?.(TILT_SELECTOR);
    if (active && active !== el) reset(active);
    active = el;
    if (!el) return;

    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;   // 0..1
      const py = (e.clientY - r.top) / r.height;   // 0..1
      const max = parseFloat(el.dataset.tilt) || MAX_TILT;
      el.classList.add('is-tilting');
      el.style.setProperty('--ry', ((px - 0.5) * 2 * max).toFixed(2) + 'deg');
      el.style.setProperty('--rx', ((0.5 - py) * 2 * max).toFixed(2) + 'deg');
      el.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
      el.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
    });
  }, { passive: true });

  document.addEventListener('pointerleave', () => active && reset(active));
  window.addEventListener('blur', () => active && reset(active));
}

/* -------------------------------------------------------------- reveal */
const REVEAL_SELECTOR = '.s-block:not(.t3d-hero), .s-product-card-entry, [data-reveal]';

function initReveal() {
  if (reduceMotion || document.body.classList.contains('t3d-no-reveal') || !('IntersectionObserver' in window)) return;

  document.documentElement.classList.add('t3d-reveal-ready');

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  const observe = root => root.querySelectorAll?.(REVEAL_SELECTOR).forEach(el => {
    if (el.dataset.t3dObserved) return;
    el.dataset.t3dObserved = '1';
    el.classList.add('t3d-reveal');
    io.observe(el);
  });

  observe(document);

  // product cards are rendered async by web components
  new MutationObserver(muts => muts.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && observe(n.parentNode || n))))
    .observe(document.getElementById('main-content') || document.body, { childList: true, subtree: true });
}

/* ---------------------------------------------------------- hero: ring */
function initRing(hero) {
  const ring = hero.querySelector('.t3d-ring');
  if (!ring) return;
  const items = [...ring.children];
  const n = items.length;
  if (!n) return;

  const step = 360 / n;
  const radius = () => Math.round((ring.offsetWidth / 2) / Math.tan(Math.PI / Math.max(n, 3)) * 1.3);
  const layout = () => items.forEach((it, i) => {
    it.style.transform = `rotateY(${i * step}deg) translateZ(${radius()}px)`;
  });
  layout();
  window.addEventListener('resize', layout, { passive: true });

  let angle = 0;
  let target = 0;
  let paused = false;
  let dragX = null;
  const autoplay = hero.dataset.autoplay !== 'false' && !reduceMotion;

  const tick = () => {
    if (autoplay && !paused && dragX === null) target -= 0.08;
    angle += (target - angle) * 0.08;
    ring.style.transform = `translateZ(-${radius()}px) rotateY(${angle}deg)`;
    const front = ((Math.round(-angle / step) % n) + n) % n;
    items.forEach((it, i) => it.classList.toggle('is-front', i === front));
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  hero.addEventListener('pointerenter', () => paused = true);
  hero.addEventListener('pointerleave', () => paused = false);
  hero.querySelector('[data-ring-prev]')?.addEventListener('click', () => target += step);
  hero.querySelector('[data-ring-next]')?.addEventListener('click', () => target -= step);

  const stage = hero.querySelector('.t3d-ring-stage');
  stage?.addEventListener('pointerdown', e => { dragX = e.clientX; stage.setPointerCapture(e.pointerId); });
  stage?.addEventListener('pointermove', e => {
    if (dragX === null) return;
    target += (e.clientX - dragX) * 0.35 * (document.dir === 'rtl' ? -1 : 1);
    dragX = e.clientX;
  });
  const endDrag = () => {
    if (dragX === null) return;
    dragX = null;
    target = Math.round(target / step) * step; // snap
  };
  stage?.addEventListener('pointerup', endDrag);
  stage?.addEventListener('pointercancel', endDrag);
}

/* ------------------------------------------------ hero: layers / float */
function initParallax(hero) {
  if (reduceMotion) return;
  const layers = hero.querySelectorAll('[data-depth]');
  if (!layers.length) return;

  let tx = 0, ty = 0, cx = 0, cy = 0;
  if (finePointer) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
  } else if (window.DeviceOrientationEvent) {
    window.addEventListener('deviceorientation', e => {
      if (e.gamma == null) return;
      tx = Math.max(-0.5, Math.min(0.5, e.gamma / 60));
      ty = Math.max(-0.5, Math.min(0.5, (e.beta - 45) / 60));
    }, { passive: true });
  }

  const loop = () => {
    cx += (tx - cx) * 0.07;
    cy += (ty - cy) * 0.07;
    layers.forEach(l => {
      const d = parseFloat(l.dataset.depth) || 0;
      l.style.transform = `translate3d(${(-cx * d * 60).toFixed(2)}px, ${(-cy * d * 60).toFixed(2)}px, ${d * 80}px) rotateY(${(cx * 14).toFixed(2)}deg) rotateX(${(-cy * 14).toFixed(2)}deg)`;
    });
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

function initHeroes() {
  document.querySelectorAll('.t3d-hero').forEach(hero => {
    if (hero.dataset.t3dInit) return;
    hero.dataset.t3dInit = '1';
    if (hero.classList.contains('t3d-hero--ring')) initRing(hero);
    else initParallax(hero);
  });
}

/* ------------------------------------------------ scroll depth on hero */
function initScrollDepth() {
  if (reduceMotion) return;
  const targets = document.querySelectorAll('[data-scroll-depth]');
  if (!targets.length) return;
  const onScroll = () => targets.forEach(el => {
    const r = el.getBoundingClientRect();
    const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight));
    el.style.setProperty('--scroll-p', p.toFixed(3));
  });
  window.addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });
  onScroll();
}

export default function initDepth3D() {
  document.documentElement.classList.add('t3d');
  initTilt();
  initReveal();
  initHeroes();
  initScrollDepth();
}
