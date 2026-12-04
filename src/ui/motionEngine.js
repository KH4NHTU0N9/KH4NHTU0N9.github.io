/**
 * Minimalist academic controller for theme switching, top navbar scroll-spy,
 * reading progress indicator, and gentle optional fade reveals.
 */

const THEME_STORAGE_KEY = 'kt-portfolio-theme';

function isReducedMotionPreferred() {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Applies saved or default dark (`#1c1c1d`) / light (`#ffffff`) theme cleanly.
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
    }
  } catch {
    // Storage access may be restricted cleanly in private browsing.
  }

  const applyTheme = (theme) => {
    currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'light' ? '#ffffff' : '#1c1c1d');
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
 * Updates active top navbar item on scroll and drives the thin bottom-border reading progress bar.
 */
export function bindTopNavScrollSpy() {
  const navLinks = Array.from(document.querySelectorAll('[data-spy-link]'));
  const progressBar = document.getElementById('read-progress');
  const targets = ['#about', '#projects', '#writeups', '#credentials']
    .map((sel) => ({ id: sel, el: document.querySelector(sel) }))
    .filter((entry) => Boolean(entry.el));

  if (navLinks.length === 0 && !progressBar) {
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
  const updateOnScroll = () => {
    ticking = false;
    const scrollPos = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

    if (progressBar) {
      const ratio = Math.max(0, Math.min(1, scrollPos / maxScroll));
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    if (targets.length === 0) {
      return;
    }

    if (scrollPos + window.innerHeight >= document.documentElement.scrollHeight - 40) {
      setActive('#credentials');
      return;
    }

    const probeY = scrollPos + 140;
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
        window.requestAnimationFrame(updateOnScroll);
      }
    },
    { passive: true },
  );
  window.addEventListener('resize', updateOnScroll, { passive: true });
  updateOnScroll();
}

/**
 * Lightweight progressive reveal observer respecting prefers-reduced-motion.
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
            entry.target.classList.add('is-revealed');
            this.observer?.unobserve(entry.target);
          }
        },
        { threshold: 0.05, rootMargin: '0px 0px -16px 0px' },
      );
    }
  }

  observeSubtree(root = document) {
    const nodes = root.querySelectorAll('[data-reveal]');
    for (const node of nodes) {
      if (this.reduced || !this.observer) {
        node.classList.add('is-revealed');
      } else {
        this.observer.observe(node);
      }
    }
  }
}
