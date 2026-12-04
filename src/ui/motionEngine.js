/**
 * Lightweight vanilla motion, scroll-spy, cursor, and theme controller.
 * Implements 4 cohesive interactive effects while respecting prefers-reduced-motion
 * and hiding pointer-only mechanics on touch viewports.
 */

const THEME_STORAGE_KEY = 'kt-portfolio-theme';

function isReducedMotionPreferred() {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isFinePointerDevice() {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

/**
 * Applies saved or system-preferred dark/light theme cleanly.
 *
 * @param {HTMLElement | null} toggleBtn
 * @param {HTMLElement | null} iconEl
 */
export function initThemeToggle(toggleBtn, iconEl) {
  let currentTheme = 'dark';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      currentTheme = saved;
    } else if (window.matchMedia?.('(prefers-color-scheme: light)').matches) {
      currentTheme = 'light';
    }
  } catch {
    // Storage access may be restricted cleanly in private browsing.
  }

  const applyTheme = (theme) => {
    currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'light' ? '#f6f5f0' : '#0b0c0f');
    }
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(theme === 'light'));
    }
    if (iconEl) {
      iconEl.textContent = theme === 'light' ? '☾' : '☀';
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Safe no-op when storage unavailable.
    }
  };

  applyTheme(currentTheme);

  toggleBtn?.addEventListener('click', () => {
    applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
  });
}

/**
 * Highlights whichever of the 4 top navigation sections is active in the viewport.
 */
export function bindTopNavScrollSpy() {
  const navLinks = Array.from(document.querySelectorAll('[data-spy-link]'));
  const targets = ['#projects', '#writeups', '#credentials', '#contact']
    .map((sel) => ({ id: sel, el: document.querySelector(sel) }))
    .filter((entry) => Boolean(entry.el));

  if (navLinks.length === 0 || targets.length === 0) {
    return;
  }

  const setActive = (activeId) => {
    for (const lnk of navLinks) {
      const match = lnk.getAttribute('data-spy-link') === activeId;
      lnk.classList.toggle('is-active', match);
      if (match) {
        lnk.setAttribute('aria-current', 'location');
      } else {
        lnk.removeAttribute('aria-current');
      }
    }
  };

  let ticking = false;
  const evaluateActiveSection = () => {
    ticking = false;
    const scrollPos = window.scrollY;
    if (scrollPos < 140) {
      setActive(null);
      return;
    }

    const nearBottom = window.innerHeight + scrollPos >= document.documentElement.scrollHeight - 48;
    if (nearBottom) {
      setActive('#contact');
      return;
    }

    const probeY = scrollPos + Math.min(260, window.innerHeight * 0.34);
    let current = targets[0].id;
    for (const item of targets) {
      if (item.el.offsetTop <= probeY) {
        current = item.id;
      }
    }
    setActive(current);
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(evaluateActiveSection);
      }
    },
    { passive: true },
  );
  window.addEventListener('resize', evaluateActiveSection, { passive: true });
  evaluateActiveSection();
}

/**
 * Animates rotating role tagline & hero line stagger entrance.
 *
 * @param {HTMLElement | null} roleEl
 * @param {readonly string[]} roles
 */
export function initHeroRoleCycle(roleEl, roles) {
  if (!roleEl || !Array.isArray(roles) || roles.length === 0) {
    return;
  }
  roleEl.textContent = roles[0];
  if (isReducedMotionPreferred() || roles.length === 1) {
    return;
  }

  let idx = 0;
  let timerId = null;

  const tick = () => {
    if (document.hidden) {
      return;
    }
    idx = (idx + 1) % roles.length;
    roleEl.classList.add('is-swapping');
    window.setTimeout(() => {
      roleEl.textContent = roles[idx];
      roleEl.classList.remove('is-swapping');
    }, 240);
  };

  timerId = window.setInterval(tick, 3200);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    } else if (!document.hidden && timerId === null) {
      timerId = window.setInterval(tick, 3200);
    }
  });
}

/**
 * Observes [data-reveal] elements and [data-count-target] numeric counters cleanly.
 */
export class ScrollRevealEngine {
  constructor() {
    this.reduced = isReducedMotionPreferred();
    this.observer = null;

    if (!this.reduced && typeof IntersectionObserver === 'function') {
      this.observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) {
              continue;
            }
            this.revealNode(entry.target);
            this.observer?.unobserve(entry.target);
          }
        },
        { threshold: 0.1, rootMargin: '0px 0px -32px 0px' },
      );
    }
  }

  revealNode(el) {
    if (!el || el.classList.contains('is-revealed')) {
      return;
    }
    el.classList.add('is-revealed');

    const countTarget = el.getAttribute('data-count-target');
    if (countTarget !== null) {
      this.animateCounter(el, countTarget);
    }
  }

  animateCounter(el, rawTarget) {
    const suffix = el.getAttribute('data-count-suffix') || '';
    const decimals = Number(el.getAttribute('data-count-decimals') || '0');
    const target = Number(rawTarget);
    if (!Number.isFinite(target)) {
      return;
    }
    if (this.reduced) {
      el.textContent = `${target.toFixed(decimals)}${suffix}`;
      return;
    }

    const duration = 700;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;
      el.textContent = `${value.toFixed(decimals)}${suffix}`;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = `${target.toFixed(decimals)}${suffix}`;
      }
    };
    window.requestAnimationFrame(step);
  }

  observeSubtree(root = document) {
    const nodes = root.querySelectorAll('[data-reveal], [data-count-target]');
    for (const node of nodes) {
      if (this.reduced || !this.observer) {
        this.revealNode(node);
      } else {
        this.observer.observe(node);
      }
    }
  }
}

/**
 * Custom smooth cursor, magnetic buttons, and subtle 3D card tilt for desktop pointers only.
 */
export function initPointerInteractions() {
  if (!isFinePointerDevice() || isReducedMotionPreferred()) {
    return;
  }

  const ring = document.getElementById('cursor-ring');
  const dot = document.getElementById('cursor-dot');
  if (ring && dot) {
    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let active = false;

    const interactiveSelector = 'a, button, input, [data-tilt], .proj-card, .wu-card, .cert-card';

    let activeMagEl = null;
    let activeTiltEl = null;

    window.addEventListener(
      'pointermove',
      (ev) => {
        if (ev.pointerType !== 'mouse') {
          return;
        }
        if (!active) {
          active = true;
          ringX = ev.clientX;
          ringY = ev.clientY;
          document.body.classList.add('has-custom-cursor');
        }
        targetX = ev.clientX;
        targetY = ev.clientY;
        dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;

        const magEl = ev.target?.closest?.('[data-magnetic]') || null;
        if (activeMagEl && activeMagEl !== magEl) {
          activeMagEl.style.transform = '';
        }
        activeMagEl = magEl;
        if (magEl) {
          const rect = magEl.getBoundingClientRect();
          const dx = Math.max(-7, Math.min(7, (ev.clientX - (rect.left + rect.width / 2)) * 0.22));
          const dy = Math.max(-6, Math.min(6, (ev.clientY - (rect.top + rect.height / 2)) * 0.22));
          magEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        }

        const tiltCard = ev.target?.closest?.('[data-tilt]') || null;
        if (activeTiltEl && activeTiltEl !== tiltCard) {
          activeTiltEl.style.removeProperty('--rx');
          activeTiltEl.style.removeProperty('--ry');
        }
        activeTiltEl = tiltCard;
        if (tiltCard) {
          const rect = tiltCard.getBoundingClientRect();
          const px = (ev.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
          const py = (ev.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
          tiltCard.style.setProperty('--rx', `${(-py * 3.8).toFixed(2)}deg`);
          tiltCard.style.setProperty('--ry', `${(px * 3.8).toFixed(2)}deg`);
        }
      },
      { passive: true },
    );

    document.addEventListener(
      'pointerover',
      (ev) => {
        const hit = ev.target?.closest?.(interactiveSelector);
        ring.classList.toggle('is-hover', Boolean(hit));
      },
      { passive: true },
    );

    document.addEventListener('mouseleave', () => {
      document.body.classList.remove('has-custom-cursor');
      active = false;
      if (activeMagEl) {
        activeMagEl.style.transform = '';
        activeMagEl = null;
      }
      if (activeTiltEl) {
        activeTiltEl.style.removeProperty('--rx');
        activeTiltEl.style.removeProperty('--ry');
        activeTiltEl = null;
      }
    });

    const animateRing = () => {
      if (active) {
        ringX += (targetX - ringX) * 0.22;
        ringY += (targetY - ringY) * 0.22;
        ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
      }
      window.requestAnimationFrame(animateRing);
    };
    window.requestAnimationFrame(animateRing);
  }
}
