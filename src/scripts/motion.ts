/**
 * Motion runtime — scroll reveals, cursor spotlight, stat count-up,
 * and nav elevation. Small, dependency-free, and re-runs after every
 * view transition.
 *
 * Reveals and counters use a scroll sweep rather than IntersectionObserver.
 * IO only fires when the intersection *changes*; during a fast flick or a
 * programmatic jump an element can go from below the viewport to above it
 * without ever being sampled as intersecting, and would stay invisible
 * forever. A rAF-throttled sweep over a shrinking pending list has no such
 * gap and costs nothing once the list empties.
 */

const REDUCED = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** An element is "in play" once its top edge has entered the lower viewport. */
const isInPlay = (el: HTMLElement, ratio = 0.94) =>
  el.getBoundingClientRect().top < window.innerHeight * ratio;

/* ── Shared sweep ──────────────────────────────────────────────── */
type Pending = { el: HTMLElement; ratio: number; run: (el: HTMLElement) => void };

let pending: Pending[] = [];
let ticking = false;
let listening = false;

function sweep() {
  ticking = false;
  if (!pending.length) return;

  const next: Pending[] = [];
  for (const item of pending) {
    if (isInPlay(item.el, item.ratio)) item.run(item.el);
    else next.push(item);
  }
  pending = next;

  if (!pending.length && listening) {
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    listening = false;
  }
}

function schedule() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(sweep);
}

function watch(el: HTMLElement, ratio: number, run: (el: HTMLElement) => void) {
  pending.push({ el, ratio, run });
  if (!listening) {
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    listening = true;
  }
}

/* ── Scroll reveal, with stagger within each group ─────────────── */
function reveal(el: HTMLElement) {
  const index = Number(el.dataset.revealIndex ?? 0);
  el.style.setProperty('--reveal-delay', `${Math.min(index, 8) * 70}ms`);
  el.classList.add('is-visible');
}

function initReveals() {
  const targets = document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-reveal-bound])');
  targets.forEach((el) => {
    el.setAttribute('data-reveal-bound', '');
    if (REDUCED()) return el.classList.add('is-visible');
    watch(el, 0.94, reveal);
  });
}

/* ── Stat count-up ─────────────────────────────────────────────── */
function countUp(el: HTMLElement) {
  const target = Number(el.dataset.count);
  if (Number.isNaN(target)) return;
  const decimals = (el.dataset.count ?? '').split('.')[1]?.length ?? 0;

  if (REDUCED()) {
    el.textContent = target.toFixed(decimals);
    return;
  }

  const duration = 1300;
  const start = performance.now();
  const tick = (now: number) => {
    const t = Math.min((now - start) / duration, 1);
    const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t); // easeOutExpo
    el.textContent = (target * eased).toFixed(decimals);
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function initCounters() {
  document
    .querySelectorAll<HTMLElement>('[data-count]:not([data-count-bound])')
    .forEach((el) => {
      el.setAttribute('data-count-bound', '');
      watch(el, 0.85, countUp);
    });
}

/* ── Cursor spotlight on cards ─────────────────────────────────── */
function initSpotlight() {
  if (REDUCED() || window.matchMedia('(hover: none)').matches) return;

  document.querySelectorAll<HTMLElement>('.spotlight:not([data-spot-bound])').forEach((card) => {
    card.setAttribute('data-spot-bound', '');
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });
  });
}

/* ── Header elevation on scroll ────────────────────────────────── */
function initHeader() {
  const header = document.getElementById('site-header');
  if (!header || header.hasAttribute('data-scroll-bound')) return;
  header.setAttribute('data-scroll-bound', '');

  const update = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
  update();
  window.addEventListener('scroll', update, { passive: true });
}

/* ── Mobile navigation ─────────────────────────────────────────── */
function initMobileNav() {
  const toggle = document.getElementById('nav-toggle');
  const panel = document.getElementById('nav-panel');
  if (!toggle || !panel || toggle.hasAttribute('data-nav-bound')) return;
  toggle.setAttribute('data-nav-bound', '');

  const setOpen = (open: boolean) => {
    toggle.setAttribute('aria-expanded', String(open));
    panel.classList.toggle('hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  };

  toggle.addEventListener('click', () =>
    setOpen(toggle.getAttribute('aria-expanded') !== 'true')
  );
  panel.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (e) => e.key === 'Escape' && setOpen(false));
}

export function initMotion() {
  // A view transition swaps the DOM; anything still queued points at
  // detached nodes.
  pending = pending.filter((item) => item.el.isConnected);

  initReveals();
  initCounters();
  initSpotlight();
  initHeader();
  initMobileNav();
  sweep(); // reveal whatever is already on screen at load
}

document.documentElement.classList.add('js');
initMotion();
document.addEventListener('astro:page-load', initMotion);
