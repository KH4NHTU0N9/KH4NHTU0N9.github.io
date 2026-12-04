import { PORTFOLIO_DATA } from './data/portfolioData.js?v=pf32';
import { PortfolioView } from './ui/portfolioView.js?v=pf32';
import { renderCvSheet } from './ui/cvView.js?v=pf32';
import {
  initThemeToggle,
  bindTopNavScrollSpy,
  initPointerInteractions,
} from './ui/motionEngine.js?v=pf32';

/**
 * Sets up mobile top-bar navigation dropdown drawer with close-on-click behavior.
 */
function bindMobileNavDrawer() {
  const btn = document.getElementById('mobile-nav-btn');
  const drawer = document.getElementById('mobile-nav-drawer');
  if (!btn || !drawer) {
    return;
  }

  const closeDrawer = () => {
    drawer.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
  };

  btn.addEventListener('click', () => {
    const nextHidden = !drawer.hidden;
    drawer.hidden = nextHidden;
    btn.setAttribute('aria-expanded', String(!nextHidden));
  });

  drawer.querySelectorAll('a').forEach((lnk) => {
    lnk.addEventListener('click', closeDrawer);
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && !drawer.hidden) {
      closeDrawer();
      btn.focus();
    }
  });
}

function boot() {
  const cvStandaloneRoot = document.getElementById('cv-standalone-root');
  if (cvStandaloneRoot) {
    renderCvSheet(cvStandaloneRoot, PORTFOLIO_DATA);
    const printBtn = document.getElementById('cv-print-btn');
    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }
    return;
  }

  initThemeToggle(
    document.getElementById('theme-toggle-btn'),
    document.getElementById('theme-toggle-icon'),
  );

  const view = new PortfolioView({
    heroRoot: document.getElementById('hero'),
    projectsRoot: document.getElementById('projects'),
    writeupsRoot: document.getElementById('writeups'),
    credsRoot: document.getElementById('credentials'),
    contactRoot: document.getElementById('contact'),
    cmdModalRoot: document.getElementById('cmd-palette-modal'),
    detailModalRoot: document.getElementById('detail-modal'),
    cvModalRoot: document.getElementById('cv-modal'),
  });

  document.getElementById('topbar-cmd-btn')?.addEventListener('click', () => view.openCommandPalette());
  document.getElementById('topbar-cv-btn')?.addEventListener('click', (ev) => view.openCvModal(ev.currentTarget));

  bindMobileNavDrawer();
  bindTopNavScrollSpy();
  initPointerInteractions();
}

boot();
