import { PORTFOLIO_DATA } from './data/portfolioData.js';
import { PortfolioView } from './ui/portfolioView.js';
import { renderCvSheet } from './ui/cvView.js';

/**
 * Sets up scroll-based active highlighting on sidebar section links.
 */
function bindSidebarScrollSpy() {
  const links = Array.from(document.querySelectorAll('.wb-sidebar .sb-link[href^="#"]'));
  if (links.length === 0 || typeof IntersectionObserver !== 'function') {
    return;
  }
  const sections = links
    .map((lnk) => document.querySelector(lnk.getAttribute('href')))
    .filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          continue;
        }
        const id = `#${entry.target.id}`;
        for (const lnk of links) {
          lnk.classList.toggle('is-active', lnk.getAttribute('href') === id);
        }
      }
    },
    { rootMargin: '-22% 0px -65% 0px', threshold: 0.01 },
  );

  for (const sec of sections) {
    observer.observe(sec);
  }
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

  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const view = new PortfolioView({
    shellRoot: document.getElementById('wb-shell'),
    sidebarRoot: document.getElementById('wb-sidebar'),
    sidebarBackdrop,
    heroRoot: document.getElementById('hero-section'),
    workbenchRoot: document.getElementById('soc-workbench'),
    activityRoot: document.getElementById('activity-strip'),
    casesRoot: document.getElementById('case-studies'),
    writeupsRoot: document.getElementById('ctf-writeups'),
    labsRoot: document.getElementById('network-labs'),
    skillsRoot: document.getElementById('skills-matrix'),
    credsRoot: document.getElementById('credentials'),
    cmdModalRoot: document.getElementById('cmd-palette-modal'),
    detailModalRoot: document.getElementById('detail-modal'),
    cvModalRoot: document.getElementById('cv-modal'),
  });

  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => view.openMobileSidebar());
  sidebarBackdrop?.addEventListener('click', () => view.closeMobileSidebar());
  document.getElementById('topbar-cmd-btn')?.addEventListener('click', () => view.openCommandPalette());
  document.getElementById('topbar-paste-btn')?.addEventListener('click', () => {
    view.togglePasteBox(true);
    document.getElementById('hero-section')?.scrollIntoView({ behavior: 'smooth' });
  });
  document.getElementById('topbar-cv-btn')?.addEventListener('click', (ev) => view.openCvModal(ev.currentTarget));

  bindSidebarScrollSpy();
}

boot();
