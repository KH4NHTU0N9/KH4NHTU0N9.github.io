import { createEl, createSafeLink, isSafeExternalUrl } from '../utils/security.js?v=pf28';
import { PORTFOLIO_DATA, getCertificateGalleryItems } from '../data/portfolioData.js?v=pf28';
import { renderCvSheet } from './cvView.js?v=pf28';

const CASE_CATEGORIES = [
  { id: 'all', label: 'All (6)' },
  { id: 'soc', label: 'SOC & DFIR' },
  { id: 'linux', label: 'Linux & Network' },
  { id: 'embedded', label: 'Embedded & AppSec' },
];

const WRITEUP_CATEGORIES = [
  { id: 'all', label: 'All (12)' },
  { id: 'disk', label: 'Disk & Memory' },
  { id: 'network', label: 'Network & Logs' },
  { id: 'steg', label: 'Steg & Binary' },
  { id: 'web', label: 'Web & Auth' },
];

const CERT_CATEGORIES = [
  { id: 'all', label: 'All (7)' },
  { id: 'coursera', label: 'Coursera (4)' },
  { id: 'honor', label: 'FPTU Honors & Club (3)' },
];

/**
 * Pure SOC Analyst Portfolio controller.
 * Renders the sidebar, hero overview, filterable case studies, searchable CTF write-ups,
 * NWC303 network labs, skills matrix, credentials, Cmd+K palette, and 1-page A4 CV modal.
 */
export class PortfolioView {
  /**
   * @param {{
   *   shellRoot: HTMLElement | null,
   *   sidebarRoot: HTMLElement | null,
   *   sidebarBackdrop: HTMLElement | null,
   *   heroRoot: HTMLElement | null,
   *   casesRoot: HTMLElement | null,
   *   writeupsRoot: HTMLElement | null,
   *   labsRoot: HTMLElement | null,
   *   skillsRoot: HTMLElement | null,
   *   credsRoot: HTMLElement | null,
   *   cmdModalRoot: HTMLElement | null,
   *   detailModalRoot: HTMLElement | null,
   *   cvModalRoot: HTMLElement | null,
   * }} roots
   * @param {typeof PORTFOLIO_DATA} [data]
   */
  constructor(roots, data = PORTFOLIO_DATA) {
    this.roots = roots;
    this.data = data;

    this.activeCaseCat = 'all';
    this.activeWuCat = 'all';
    this.activeCertCat = 'all';
    this.wuSearchQuery = '';
    this.lastOpener = null;

    this.caseGridEl = null;
    this.caseFilterButtons = new Map();
    this.wuGridEl = null;
    this.wuCountEl = null;
    this.wuFilterButtons = new Map();
    this.certGridEl = null;
    this.certFilterButtons = new Map();

    this.renderSidebar();
    this.renderHero();
    this.renderCaseStudiesSection();
    this.renderWriteupsSection();
    this.renderLabsSection();
    this.renderSkillsSection();
    this.renderCredentialsSection();
    this.initCvModalShell();
    this.bindKeyboardShortcuts();
  }

  /**
   * Builds a unified searchable index for the Cmd+K Command Palette.
   * @returns {Array<{ id: string, title: string, kind: string, action: () => void }>}
   */
  buildSearchIndex() {
    const entries = [];
    for (const cs of this.data.caseStudies) {
      entries.push({
        id: cs.id,
        title: `${cs.id}: ${cs.title}`,
        kind: cs.categoryLabel.toUpperCase(),
        action: () => this.openCaseDetailModal(cs, document.body),
      });
    }
    for (const wu of this.data.writeups) {
      entries.push({
        id: wu.id,
        title: `${wu.id}: ${wu.title}`,
        kind: `WRITE-UP · ${wu.categoryLabel.toUpperCase()}`,
        action: () => this.openWriteupModal(wu, document.body),
      });
    }
    entries.push(
      {
        id: 'network-labs',
        title: 'NWC303 Hands-On Network Security Labs (20+ Packet Tracer)',
        kind: 'LABS',
        action: () => document.getElementById('network-labs')?.scrollIntoView({ behavior: 'smooth' }),
      },
      {
        id: 'skills-matrix',
        title: 'Technical Skills Matrix (DFIR, Cisco, Linux, Python/C++)',
        kind: 'SKILLS',
        action: () => document.getElementById('skills-matrix')?.scrollIntoView({ behavior: 'smooth' }),
      },
      {
        id: 'credentials',
        title: 'Education, GPA 8.57, Coursera Certificates & Clubs',
        kind: 'CREDENTIALS',
        action: () => document.getElementById('credentials')?.scrollIntoView({ behavior: 'smooth' }),
      },
      {
        id: 'cv-a4',
        title: 'Open 1-Page A4 CV / Printable Resume',
        kind: 'RESUME',
        action: () => this.openCvModal(document.body),
      },
    );
    for (const cert of getCertificateGalleryItems(this.data)) {
      entries.push({
        id: cert.id,
        title: `CERT: ${cert.title}`,
        kind: `${cert.badge} · ${cert.date}`,
        action: () => this.openCertificateModal(cert, document.body),
      });
    }
    return entries;
  }

  bindKeyboardShortcuts() {
    document.addEventListener('keydown', (ev) => {
      const key = ev.key.toLowerCase();
      if ((ev.metaKey || ev.ctrlKey) && key === 'k') {
        ev.preventDefault();
        this.openCommandPalette();
        return;
      }
      if (ev.key === 'Escape') {
        if (this.roots.cmdModalRoot && !this.roots.cmdModalRoot.hidden) {
          this.closeCommandPalette();
        } else if (this.roots.detailModalRoot && !this.roots.detailModalRoot.hidden) {
          this.closeDetailModal();
        } else if (this.roots.cvModalRoot && !this.roots.cvModalRoot.hidden) {
          this.closeCvModal();
        } else {
          this.closeMobileSidebar();
        }
      }
    });
  }

  openMobileSidebar() {
    this.roots.sidebarRoot?.classList.add('is-open');
    if (this.roots.sidebarBackdrop) {
      this.roots.sidebarBackdrop.hidden = false;
    }
  }

  closeMobileSidebar() {
    this.roots.sidebarRoot?.classList.remove('is-open');
    if (this.roots.sidebarBackdrop) {
      this.roots.sidebarBackdrop.hidden = true;
    }
  }

  renderSidebar() {
    const sb = this.roots.sidebarRoot;
    if (!sb) {
      return;
    }
    sb.textContent = '';

    const { profile } = this.data;

    // Brand row
    const brandRow = createEl('div', 'sb-brand-row');
    const brandLink = createEl('a', 'sb-brand');
    brandLink.href = '#hero-section';
    const logoGrid = createEl('span', 'sb-logo-grid');
    logoGrid.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 4; i += 1) {
      logoGrid.appendChild(createEl('span'));
    }
    brandLink.append(logoGrid, createEl('span', '', profile.handle));

    const collapseBtn = createEl('button', 'wb-icon-btn', '|<');
    collapseBtn.type = 'button';
    collapseBtn.title = 'Toggle sidebar';
    collapseBtn.addEventListener('click', () => {
      if (window.innerWidth <= 900) {
        this.closeMobileSidebar();
      } else {
        this.roots.shellRoot?.classList.toggle('is-sidebar-collapsed');
      }
    });
    brandRow.append(brandLink, collapseBtn);
    sb.appendChild(brandRow);

    // Search trigger
    const searchBtn = createEl('button', 'sb-search-trigger');
    searchBtn.type = 'button';
    const leftText = createEl('span', '', 'Search portfolio');
    const kbdWrap = createEl('span', 'sb-search-trigger__keys');
    kbdWrap.append(createEl('kbd', '', '⌘'), createEl('kbd', '', 'K'));
    searchBtn.append(leftText, kbdWrap);
    searchBtn.addEventListener('click', () => {
      this.closeMobileSidebar();
      this.openCommandPalette();
    });
    sb.appendChild(searchBtn);

    // Overview link
    const topNav = createEl('nav', 'sb-nav-group');
    topNav.setAttribute('aria-label', 'Overview navigation');
    const homeLink = createEl('a', 'sb-link is-active');
    homeLink.href = '#hero-section';
    const homeLeft = createEl('span', 'sb-link__left');
    homeLeft.append(createEl('span', 'sb-badge-icon tone-amber', 'OV'), createEl('span', '', 'Overview'));
    homeLink.appendChild(homeLeft);
    homeLink.addEventListener('click', () => this.closeMobileSidebar());
    topNav.appendChild(homeLink);
    sb.appendChild(topNav);

    // Portfolio Sections Tree
    const catNav = createEl('nav', 'sb-nav-group');
    catNav.setAttribute('aria-label', 'Portfolio sections');
    catNav.appendChild(createEl('span', 'sb-section-label', 'PORTFOLIO SECTIONS'));
    const categories = [
      { href: '#case-studies', label: 'Case Studies', code: 'CS', tone: 'tone-blue', count: `${this.data.caseStudies.length} >` },
      { href: '#ctf-writeups', label: 'CTF Write-ups', code: 'WU', tone: 'tone-emerald', count: `${this.data.writeups.length} >` },
      { href: '#network-labs', label: 'Network Labs', code: 'NW', tone: 'tone-teal', count: '20+ >' },
      { href: '#skills-matrix', label: 'Skills Matrix', code: 'SK', tone: 'tone-indigo', count: `${this.data.skillGroups.length} >` },
      { href: '#credentials', label: 'Certs & Honors', code: 'CR', tone: 'tone-coral', count: '8 >' },
    ];
    for (const cat of categories) {
      const a = createEl('a', 'sb-link');
      a.href = cat.href;
      const left = createEl('span', 'sb-link__left');
      left.append(createEl('span', `sb-badge-icon ${cat.tone}`, cat.code), createEl('span', '', cat.label));
      a.append(left, createEl('span', 'sb-link__right', cat.count));
      a.addEventListener('click', () => this.closeMobileSidebar());
      catNav.appendChild(a);
    }
    sb.appendChild(catNav);

    // Bottom Actions
    const foot = createEl('div', 'sb-footer');
    const cvCta = createEl('button', 'sb-cta-cv');
    cvCta.type = 'button';
    cvCta.append(createEl('span', '', 'View 1-Page A4 CV'), createEl('span', '', 'A4 →'));
    cvCta.addEventListener('click', () => {
      this.closeMobileSidebar();
      this.openCvModal(cvCta);
    });
    foot.appendChild(cvCta);

    const extProfiles = [
      { label: 'GitHub', href: profile.links.github },
      { label: 'CyLab (88)', href: profile.links.cylab },
      { label: 'TryHackMe', href: profile.links.tryhackme },
      { label: 'Email', href: `mailto:${profile.email}`, allowMailto: true },
    ];
    if (isSafeExternalUrl(profile.links.linkedin)) {
      extProfiles.splice(1, 0, { label: 'LinkedIn', href: profile.links.linkedin });
    }
    for (const p of extProfiles) {
      const lnk = createSafeLink(p.href, 'sb-link', '', { allowMailto: Boolean(p.allowMailto) });
      const left = createEl('span', 'sb-link__left', p.label);
      lnk.append(left, createEl('span', 'sb-link__right', '↗'));
      foot.appendChild(lnk);
    }
    sb.appendChild(foot);
  }

  renderHero() {
    const root = this.roots.heroRoot;
    if (!root) {
      return;
    }
    root.textContent = '';

    const { profile } = this.data;
    const grid = createEl('div', 'hero-workbench-grid');

    // LEFT COLUMN: Pure Portfolio Identity
    const left = createEl('div', 'hero-left');

    const badges = createEl('div', 'hero-badges');
    badges.append(
      createEl('span', 'pill-dark', `● ${profile.handle} · ${profile.studentId}`),
      createEl('span', 'pill-gold', `GPA ${profile.gpa} · 2× HONORABLE`),
    );
    left.appendChild(badges);

    const h1 = createEl('h1', 'hero-mega-title');
    h1.append(
      document.createTextNode(profile.fullName.toUpperCase()),
      document.createElement('br'),
      document.createTextNode('SOC ANALYST '),
      createEl('span', 'hl-gold', 'PORTFOLIO.'),
    );
    left.appendChild(h1);

    left.appendChild(createEl('p', 'hero-sub', profile.careerObjective));

    const metaStrip = createEl('div', 'hero-dir-bar');
    metaStrip.append(
      createEl('strong', '', 'FPT UNIVERSITY HCMC · INFORMATION ASSURANCE'),
      createEl('span', 'muted-note', 'TOEFL ITP 517 · 3× MOS · 4× Coursera'),
    );
    left.appendChild(metaStrip);

    const btnRow = createEl('div', 'hero-btn-row');
    const cvBtn = createEl('button', 'nb-btn nb-btn--gold', 'View 1-Page A4 CV');
    cvBtn.type = 'button';
    cvBtn.addEventListener('click', () => this.openCvModal(cvBtn));

    const casesLink = createEl('a', 'nb-btn', 'Case Studies →');
    casesLink.href = '#case-studies';

    const githubLink = createSafeLink(profile.links.github, 'nb-btn', 'GitHub ↗');
    const emailLink = createSafeLink(`mailto:${profile.email}`, 'nb-btn', 'Contact Me', { allowMailto: true });
    btnRow.append(cvBtn, casesLink, githubLink, emailLink);
    left.appendChild(btnRow);

    // 3 KPI Counters
    const kpis = createEl('div', 'kpi-strip');
    const kpiItems = [
      { label: 'CYLAB SOLVES', val: '88' },
      { label: 'CTF WRITE-UPS', val: '25+' },
      { label: 'PACKET TRACER LABS', val: '20+' },
    ];
    for (const k of kpiItems) {
      const box = createEl('div', 'kpi-box');
      box.append(createEl('span', 'kpi-box__label', k.label), createEl('strong', 'kpi-box__val', k.val));
      kpis.appendChild(box);
    }
    left.appendChild(kpis);

    // RIGHT COLUMN: Dossier Module Grid
    const right = createEl('div', 'hero-right');
    const bar = createEl('div', 'hero-dir-bar');
    bar.append(createEl('strong', '', 'VERIFIED PROOF · QUICK JUMP'), createEl('span', 'muted-note', 'Projects, CTF & Labs'));
    right.appendChild(bar);

    const dirGrid = createEl('div', 'dir-grid');
    const tiles = [
      { title: 'IAO202 PCAP Lab', sub: '222 DNS / 56 Beacons', code: 'PC', tone: 'tone-amber', onClick: () => this.openCaseDetailModal(this.data.caseStudies[0], right) },
      { title: 'Linux AI Monitor', sub: 'CentOS systemd RCA', code: 'LX', tone: 'tone-emerald', onClick: () => this.openCaseDetailModal(this.data.caseStudies[1], right) },
      { title: 'RTL8720DN Audit', sub: '12 CWEs · 355 ASan', code: 'RF', tone: 'tone-coral', onClick: () => this.openCaseDetailModal(this.data.caseStudies[2], right) },
      { title: 'NWC204 & NWC303', sub: '20+ Cisco Security Labs', code: 'NW', tone: 'tone-blue', onClick: () => document.getElementById('network-labs')?.scrollIntoView({ behavior: 'smooth' }) },
      { title: 'IOT102 UAV (91%)', sub: 'IEEE Paper · 800ms', code: 'UV', tone: 'tone-indigo', onClick: () => this.openCaseDetailModal(this.data.caseStudies[4], right) },
      { title: 'CyLab Academy', sub: '88 Solved · 9 Paths', code: '88', tone: 'tone-teal', href: profile.links.cylab },
      { title: 'CTF Write-ups', sub: '12 Deep Walkthroughs', code: 'WU', tone: 'tone-emerald', onClick: () => document.getElementById('ctf-writeups')?.scrollIntoView({ behavior: 'smooth' }) },
      { title: 'Coursera & Honors', sub: '4 Certs · GPA 8.57', code: 'CR', tone: 'tone-amber', onClick: () => document.getElementById('credentials')?.scrollIntoView({ behavior: 'smooth' }) },
    ];

    for (const t of tiles) {
      const tile = t.href ? createSafeLink(t.href, 'dir-tile', '') : createEl('button', 'dir-tile');
      if (!t.href) {
        tile.type = 'button';
        tile.addEventListener('click', t.onClick);
      }
      const icon = createEl('span', `icon-sq ${t.tone}`, t.code);
      const body = createEl('span', 'dir-tile__body');
      body.append(createEl('span', 'dir-tile__title', t.title), createEl('span', 'dir-tile__sub', t.sub));
      tile.append(icon, body, createEl('span', 'dir-tile__arrow', '→'));
      dirGrid.appendChild(tile);
    }
    right.appendChild(dirGrid);

    const spotlight = createEl('button', 'spotlight-yellow');
    spotlight.type = 'button';
    const spotCopy = createEl('div');
    spotCopy.append(
      createEl('span', 'spotlight-yellow__eyebrow', 'AVAILABLE FOR INTERNSHIP'),
      createEl('h3', 'spotlight-yellow__title', 'SOC ANALYST INTERN · HCMC'),
      createEl('span', 'spotlight-yellow__sub', 'FPTU InfoSec · View 1-Page A4 CV →'),
    );
    spotlight.append(spotCopy, createEl('span', 'dropzone-tag', 'PDF READY'));
    spotlight.addEventListener('click', () => this.openCvModal(spotlight));
    right.appendChild(spotlight);

    grid.append(left, right);
    root.appendChild(grid);
  }

  renderCaseStudiesSection() {
    const root = this.roots.casesRoot;
    if (!root) {
      return;
    }
    root.textContent = '';

    const head = createEl('div', 'wb-sec-head');
    const left = createEl('div');
    left.append(
      createEl('span', 'wb-eyebrow', '01 // VERIFIED PROJECTS & CASE STUDIES'),
      createEl('h2', 'wb-sec-title', 'Security Investigations, Hardening & Systems'),
      createEl('p', 'wb-sec-sub', 'Context → Tooling & Methodology → Measured Outcomes. Click Inspect Evidence for exact detection rules & metrics.'),
    );
    head.appendChild(left);

    const filters = createEl('div', 'filter-pills');
    for (const cat of CASE_CATEGORIES) {
      const btn = createEl('button', 'filter-pill', cat.label);
      btn.type = 'button';
      btn.addEventListener('click', () => this.filterCaseStudies(cat.id));
      this.caseFilterButtons.set(cat.id, btn);
      filters.appendChild(btn);
    }
    head.appendChild(filters);
    root.appendChild(head);

    this.caseGridEl = createEl('div', 'cards-grid cards-grid--2');
    root.appendChild(this.caseGridEl);
    this.filterCaseStudies('all');
  }

  filterCaseStudies(categoryId) {
    this.activeCaseCat = categoryId;
    for (const [id, btn] of this.caseFilterButtons.entries()) {
      const active = id === categoryId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
    if (!this.caseGridEl) {
      return;
    }
    this.caseGridEl.textContent = '';

    const items =
      categoryId === 'all'
        ? this.data.caseStudies
        : this.data.caseStudies.filter((c) => c.category === categoryId);

    for (const cs of items) {
      const card = createEl('article', 'wb-card');

      const top = createEl('div', 'wb-card__top');
      top.append(
        createEl('span', 'mono-tag', `${cs.id} · ${cs.categoryLabel}`),
        createEl('span', 'muted-note', cs.timeframe),
      );

      card.append(
        top,
        createEl('h3', 'wb-card__title', cs.title),
        createEl('p', 'wb-card__sub', `${cs.role} — ${cs.subtitle}`),
        createEl('p', 'wb-card__body', cs.cvFormula.result),
      );

      const tags = createEl('div', 'tag-row');
      for (const tag of cs.mitreTags.slice(0, 5)) {
        tags.appendChild(createEl('span', 'tech-tag', tag));
      }
      card.appendChild(tags);

      const foot = createEl('div', 'wb-card__foot');
      const inspectBtn = createEl('button', 'nb-btn nb-btn--sm nb-btn--gold', 'Inspect Evidence →');
      inspectBtn.type = 'button';
      inspectBtn.addEventListener('click', () => this.openCaseDetailModal(cs, inspectBtn));
      foot.appendChild(inspectBtn);

      if (cs.repoUrl && isSafeExternalUrl(cs.repoUrl)) {
        foot.appendChild(createSafeLink(cs.repoUrl, 'inline-link', 'GitHub Repo ↗'));
      } else {
        foot.appendChild(createEl('span', 'muted-note', 'FPTU Lab Report'));
      }
      card.appendChild(foot);
      this.caseGridEl.appendChild(card);
    }
  }

  renderWriteupsSection() {
    const root = this.roots.writeupsRoot;
    if (!root) {
      return;
    }
    root.textContent = '';

    const head = createEl('div', 'wb-sec-head');
    const left = createEl('div');
    left.append(
      createEl('span', 'wb-eyebrow', '02 // SHOW, DON’T JUST TELL · CTF WRITE-UP ARCHIVE'),
      createEl('h2', 'wb-sec-title', 'Forensics, PCAP & CTF Investigation Walkthroughs'),
      createEl('p', 'wb-sec-sub', 'Selected walkthroughs from 88 solved CyLab Academy (picoCTF) challenges with real CLI commands and DFIR takeaways.'),
    );
    this.wuCountEl = createEl('span', 'mono-tag', `${this.data.writeups.length} WALKTHROUGHS`);
    head.append(left, this.wuCountEl);
    root.appendChild(head);

    const toolbar = createEl('div', 'wu-toolbar');
    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'search-input';
    searchInput.placeholder = 'Search write-ups (e.g. dislocker, tshark, evtx, mactime, XOR)...';
    searchInput.setAttribute('aria-label', 'Filter CTF write-ups');
    searchInput.addEventListener('input', () => {
      this.wuSearchQuery = searchInput.value.trim().toLowerCase();
      this.renderWriteupCards();
    });

    const pills = createEl('div', 'filter-pills');
    for (const cat of WRITEUP_CATEGORIES) {
      const btn = createEl('button', 'filter-pill', cat.label);
      btn.type = 'button';
      btn.addEventListener('click', () => {
        this.activeWuCat = cat.id;
        this.renderWriteupCards();
      });
      this.wuFilterButtons.set(cat.id, btn);
      pills.appendChild(btn);
    }
    toolbar.append(searchInput, pills);
    root.appendChild(toolbar);

    this.wuGridEl = createEl('div', 'cards-grid cards-grid--3');
    root.appendChild(this.wuGridEl);
    this.renderWriteupCards();
  }

  renderWriteupCards() {
    for (const [id, btn] of this.wuFilterButtons.entries()) {
      const active = id === this.activeWuCat;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
    if (!this.wuGridEl) {
      return;
    }
    this.wuGridEl.textContent = '';

    const q = this.wuSearchQuery;
    const filtered = this.data.writeups.filter((wu) => {
      const catOk = this.activeWuCat === 'all' || wu.category === this.activeWuCat;
      if (!catOk) {
        return false;
      }
      if (!q) {
        return true;
      }
      return `${wu.title} ${wu.hook} ${wu.tools.join(' ')} ${wu.steps.join(' ')}`.toLowerCase().includes(q);
    });

    if (this.wuCountEl) {
      this.wuCountEl.textContent = `${filtered.length} / ${this.data.writeups.length} WALKTHROUGHS`;
    }

    if (filtered.length === 0) {
      this.wuGridEl.appendChild(createEl('p', 'empty-box', `No write-ups matched "${this.wuSearchQuery}".`));
      return;
    }

    for (const wu of filtered) {
      const card = createEl('article', 'wb-card');
      const top = createEl('div', 'wb-card__top');
      top.append(createEl('span', 'mono-tag', `${wu.id} · ${wu.categoryLabel}`));

      card.append(
        top,
        createEl('h3', 'wb-card__title', wu.title),
        createEl('p', 'wb-card__sub', wu.platform),
        createEl('p', 'wb-card__body', wu.hook),
      );

      const tools = createEl('div', 'tag-row');
      for (const t of wu.tools) {
        tools.appendChild(createEl('span', 'tech-tag', t));
      }
      card.appendChild(tools);

      const foot = createEl('div', 'wb-card__foot');
      const btn = createEl('button', 'nb-btn nb-btn--sm', 'Read Investigation Steps →');
      btn.type = 'button';
      btn.addEventListener('click', () => this.openWriteupModal(wu, btn));
      foot.appendChild(btn);
      card.appendChild(foot);

      this.wuGridEl.appendChild(card);
    }
  }

  renderLabsSection() {
    const root = this.roots.labsRoot;
    if (!root) {
      return;
    }
    root.textContent = '';

    const head = createEl('div', 'wb-sec-head');
    const left = createEl('div');
    left.append(
      createEl('span', 'wb-eyebrow', '03 // INFRASTRUCTURE & PACKET TRACER LABS'),
      createEl('h2', 'wb-sec-title', 'NWC303 Hands-On Network Security Matrix'),
      createEl('p', 'wb-sec-sub', '20+ completed Cisco Packet Tracer configurations covering L3 switching, switch security, WLC WPA2-Enterprise & RADIUS/TACACS+.'),
    );
    head.appendChild(left);
    root.appendChild(head);

    const grid = createEl('div', 'cards-grid cards-grid--2');
    for (const track of this.data.nwcLabs) {
      const card = createEl('article', 'wb-card');
      const top = createEl('div', 'wb-card__top');
      top.append(createEl('h3', 'wb-card__title', track.track), createEl('span', 'mono-tag', track.count));
      card.appendChild(top);

      const list = createEl('ul', 'lab-list');
      for (const item of track.items) {
        list.appendChild(createEl('li', 'lab-list__item', item));
      }
      card.appendChild(list);
      grid.appendChild(card);
    }
    root.appendChild(grid);
  }

  renderSkillsSection() {
    const root = this.roots.skillsRoot;
    if (!root) {
      return;
    }
    root.textContent = '';

    const head = createEl('div', 'wb-sec-head');
    const left = createEl('div');
    left.append(
      createEl('span', 'wb-eyebrow', '04 // TECHNICAL CAPABILITIES'),
      createEl('h2', 'wb-sec-title', 'Operational Skills & Tooling'),
      createEl('p', 'wb-sec-sub', 'Mapped directly to verified projects, CTF walkthroughs, and infrastructure lab outputs.'),
    );
    head.appendChild(left);
    root.appendChild(head);

    const grid = createEl('div', 'cards-grid cards-grid--2');
    for (const grp of this.data.skillGroups) {
      const card = createEl('article', 'wb-card');
      const top = createEl('div', 'wb-card__top');
      top.append(createEl('h3', 'wb-card__title', grp.title), createEl('span', 'mono-tag', grp.badge));
      card.appendChild(top);

      const ul = createEl('ul', 'skill-items');
      for (const entry of grp.items) {
        const li = createEl('li', 'skill-item');
        li.append(createEl('strong', 'skill-item__name', entry.name), createEl('span', 'skill-item__role', entry.role));
        ul.appendChild(li);
      }
      card.appendChild(ul);
      grid.appendChild(card);
    }
    root.appendChild(grid);
  }

  createCertPreviewButton(label, cert) {
    const btn = createEl('button', 'inline-link-btn', label);
    btn.type = 'button';
    btn.addEventListener('click', () => this.openCertificateModal(cert, btn));
    return btn;
  }

  renderCredentialsSection() {
    const root = this.roots.credsRoot;
    if (!root) {
      return;
    }
    root.textContent = '';

    const head = createEl('div', 'wb-sec-head');
    const left = createEl('div');
    left.append(
      createEl('span', 'wb-eyebrow', '05 // EDUCATION, CREDENTIALS & ACTIVITIES'),
      createEl('h2', 'wb-sec-title', 'Academic Honors, Certificates & Clubs'),
      createEl('p', 'wb-sec-sub', 'Official FPT University merit awards, verified Coursera certificates, and extracurricular security activity.'),
    );
    head.appendChild(left);
    root.appendChild(head);

    const { profile, credentials } = this.data;
    const grid = createEl('div', 'cards-grid cards-grid--3');

    // Card 1: Education & Honors
    const edu = createEl('article', 'wb-card');
    edu.append(
      createEl('span', 'mono-tag', 'EDUCATION & HONORS'),
      createEl('h3', 'wb-card__title', profile.university),
      createEl('p', 'wb-card__sub', `${profile.degree} · ${profile.period} · ${profile.studentId}`),
      createEl('div', 'gpa-banner', `Current GPA: ${profile.gpa}`),
    );
    const hList = createEl('ul', 'cred-list');
    for (const h of [...credentials.honors, ...credentials.languageAndOffice]) {
      const li = createEl('li', 'cred-item');
      if (h.imagePath) {
        const row = createEl('div', 'cred-item__row');
        row.append(createEl('strong', '', h.title), this.createCertPreviewButton('Cert', h));
        li.append(row, createEl('span', 'cred-item__meta', `${h.issuer} · ${h.date}`));
      } else {
        li.append(createEl('strong', '', h.title), createEl('span', 'cred-item__meta', `${h.issuer} · ${h.date}`));
      }
      hList.appendChild(li);
    }
    edu.appendChild(hList);

    // Card 2: Coursera Verified Certs
    const certs = createEl('article', 'wb-card');
    certs.append(
      createEl('span', 'mono-tag', 'VERIFIED COURSERA'),
      createEl('h3', 'wb-card__title', 'Algorithms, Security & Python'),
    );
    const cList = createEl('ul', 'cred-list');
    for (const c of credentials.coursera) {
      const li = createEl('li', 'cred-item');
      const row = createEl('div', 'cred-item__row');
      const links = createEl('span', 'cred-row-actions');
      links.append(
        this.createCertPreviewButton('Cert', c),
        createSafeLink(c.verifyUrl, 'inline-link', 'Verify ↗'),
      );
      row.append(createEl('strong', '', c.title), links);
      li.append(row, createEl('span', 'cred-item__meta', `${c.issuer} · ${c.date}`));
      cList.appendChild(li);
    }
    certs.appendChild(cList);

    // Card 3: Clubs, CTF Platforms & Research
    const acts = createEl('article', 'wb-card');
    acts.append(
      createEl('span', 'mono-tag', 'CLUBS, CTF & RESEARCH'),
      createEl('h3', 'wb-card__title', 'Community & Research Activity'),
    );
    const aList = createEl('ul', 'cred-list');
    for (const act of credentials.activities) {
      const li = createEl('li', 'cred-item');
      const row = createEl('div', 'cred-item__row');
      row.append(createEl('strong', '', act.title));
      if (act.url && isSafeExternalUrl(act.url)) {
        row.appendChild(createSafeLink(act.url, 'inline-link', 'Profile ↗'));
      } else if (act.cert?.imagePath) {
        row.appendChild(this.createCertPreviewButton('Cert', act.cert));
      }
      li.append(row, createEl('span', 'cred-item__meta', `${act.role} · ${act.date}`));
      aList.appendChild(li);
    }
    acts.appendChild(aList);

    grid.append(edu, certs, acts);
    root.appendChild(grid);

    // Visual Certificate Showcase Gallery
    const galleryBlock = createEl('div', 'cert-gallery-block');
    const galleryHead = createEl('div', 'wb-sec-head cert-gallery-head');
    const galleryLeft = createEl('div');
    galleryLeft.append(
      createEl('span', 'wb-eyebrow', 'ATTACHED CERTIFICATE SCANS · CLICK ANY CARD TO INSPECT'),
      createEl('h3', 'cert-gallery-title', 'Verified Certificate Gallery (7)'),
    );
    const filters = createEl('div', 'filter-pills');
    this.certFilterButtons.clear();
    for (const cat of CERT_CATEGORIES) {
      const btn = createEl('button', 'filter-pill', cat.label);
      btn.type = 'button';
      btn.addEventListener('click', () => this.filterCertificates(cat.id));
      this.certFilterButtons.set(cat.id, btn);
      filters.appendChild(btn);
    }
    galleryHead.append(galleryLeft, filters);

    this.certGridEl = createEl('div', 'cards-grid cards-grid--3 cert-gallery-grid');
    galleryBlock.append(galleryHead, this.certGridEl);
    root.appendChild(galleryBlock);
    this.filterCertificates('all');
  }

  filterCertificates(categoryId) {
    this.activeCertCat = categoryId;
    for (const [id, btn] of this.certFilterButtons.entries()) {
      const active = id === categoryId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
    if (!this.certGridEl) {
      return;
    }
    this.certGridEl.textContent = '';

    const allCerts = getCertificateGalleryItems(this.data);
    const items = categoryId === 'all' ? allCerts : allCerts.filter((c) => c.category === categoryId);

    for (const cert of items) {
      const card = createEl('article', 'wb-card cert-card');

      const top = createEl('div', 'wb-card__top');
      top.append(createEl('span', 'mono-tag', cert.badge), createEl('span', 'muted-note', cert.date));
      card.appendChild(top);

      if (isSafeExternalUrl(cert.imagePath, { allowRelativeAsset: true })) {
        const thumbBtn = createEl('button', 'cert-thumb-btn');
        thumbBtn.type = 'button';
        thumbBtn.setAttribute('aria-label', `Preview ${cert.title}`);
        thumbBtn.addEventListener('click', () => this.openCertificateModal(cert, thumbBtn));

        const img = document.createElement('img');
        img.className = 'cert-thumb-img';
        img.src = cert.imagePath;
        img.alt = `${cert.title} certificate preview`;
        img.loading = 'lazy';
        img.decoding = 'async';

        thumbBtn.append(img, createEl('span', 'cert-zoom-badge', 'Inspect ↗'));
        card.appendChild(thumbBtn);
      }

      card.append(
        createEl('h4', 'wb-card__title cert-card__title', cert.title),
        createEl('p', 'wb-card__sub', cert.issuer),
      );

      const foot = createEl('div', 'wb-card__foot');
      const inspectBtn = createEl('button', 'nb-btn nb-btn--sm nb-btn--gold', 'Full Preview');
      inspectBtn.type = 'button';
      inspectBtn.addEventListener('click', () => this.openCertificateModal(cert, inspectBtn));
      foot.appendChild(inspectBtn);

      const links = createEl('div', 'cert-foot-links');
      if (cert.pdfPath && isSafeExternalUrl(cert.pdfPath, { allowRelativeAsset: true })) {
        links.appendChild(
          createSafeLink(cert.pdfPath, 'inline-link', 'PDF ↗', {
            allowRelativeAsset: true,
            openInNewTab: true,
          }),
        );
      }
      if (cert.verifyUrl && isSafeExternalUrl(cert.verifyUrl)) {
        links.appendChild(createSafeLink(cert.verifyUrl, 'inline-link', 'Verify ↗'));
      }
      if (links.childElementCount > 0) {
        foot.appendChild(links);
      } else {
        foot.appendChild(createEl('span', 'muted-note', 'High-Res JPG'));
      }

      card.appendChild(foot);
      this.certGridEl.appendChild(card);
    }
  }

  openCommandPalette() {
    const root = this.roots.cmdModalRoot;
    if (!root) {
      return;
    }
    this.lastOpener = document.activeElement;
    root.textContent = '';

    const backdrop = createEl('div', 'modal-backdrop');
    backdrop.addEventListener('click', () => this.closeCommandPalette());

    const panel = createEl('div', 'cmd-panel');
    const input = document.createElement('input');
    input.type = 'search';
    input.className = 'cmd-input';
    input.placeholder = 'Search Case Studies, CTF Write-ups, Labs, Skills, or 1-Page CV...';
    input.setAttribute('aria-label', 'Command palette search');

    const resultsEl = createEl('div', 'cmd-results');
    const index = this.buildSearchIndex();
    let selectedIdx = 0;
    let visibleItems = index;

    const renderList = () => {
      resultsEl.textContent = '';
      const q = input.value.trim().toLowerCase();
      visibleItems = q
        ? index.filter((item) => item.title.toLowerCase().includes(q) || item.kind.toLowerCase().includes(q))
        : index;
      selectedIdx = Math.min(selectedIdx, Math.max(0, visibleItems.length - 1));

      if (visibleItems.length === 0) {
        resultsEl.appendChild(createEl('div', 'cmd-item', 'No matching items found.'));
        return;
      }

      visibleItems.slice(0, 12).forEach((item, idx) => {
        const btn = createEl('button', idx === selectedIdx ? 'cmd-item is-selected' : 'cmd-item');
        btn.type = 'button';
        btn.append(createEl('span', 'cmd-item__title', item.title), createEl('span', 'cmd-item__type', item.kind));
        btn.addEventListener('click', () => {
          this.closeCommandPalette();
          item.action();
        });
        resultsEl.appendChild(btn);
      });
    };

    input.addEventListener('input', () => {
      selectedIdx = 0;
      renderList();
    });
    input.addEventListener('keydown', (ev) => {
      if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        selectedIdx = Math.min(Math.min(11, visibleItems.length - 1), selectedIdx + 1);
        renderList();
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        selectedIdx = Math.max(0, selectedIdx - 1);
        renderList();
      } else if (ev.key === 'Enter' && visibleItems[selectedIdx]) {
        ev.preventDefault();
        this.closeCommandPalette();
        visibleItems[selectedIdx].action();
      }
    });

    panel.append(input, resultsEl);
    root.append(backdrop, panel);
    root.hidden = false;
    document.body.classList.add('is-modal-open');
    renderList();
    input.focus();
  }

  closeCommandPalette() {
    const root = this.roots.cmdModalRoot;
    if (!root || root.hidden) {
      return;
    }
    root.hidden = true;
    document.body.classList.remove('is-modal-open');
    this.lastOpener?.focus?.();
  }

  openCaseDetailModal(cs, openerEl) {
    const root = this.roots.detailModalRoot;
    if (!root) {
      return;
    }
    this.lastOpener = openerEl;
    root.textContent = '';

    const backdrop = createEl('div', 'modal-backdrop');
    backdrop.addEventListener('click', () => this.closeDetailModal());

    const dialog = createEl('div', 'modal-panel');
    const head = createEl('div', 'modal-head');
    const titleGroup = createEl('div');
    titleGroup.append(
      createEl('span', 'wb-eyebrow', `${cs.id} · ${cs.categoryLabel} · ${cs.timeframe}`),
      createEl('h2', 'modal-title', cs.title),
    );
    const closeBtn = createEl('button', 'nb-btn nb-btn--sm', '✕ Close');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => this.closeDetailModal());
    head.append(titleGroup, closeBtn);

    const body = createEl('div', 'modal-list');
    body.append(
      createEl('p', 'inline-link', `Role: ${cs.role}`),
      createEl('p', 'wb-card__body', cs.summary),
      createEl('h3', 'modal-subheading', 'Problem Context & Stack'),
      createEl('p', 'wb-card__body', `${cs.cvFormula.context} (Tools: ${cs.cvFormula.tools})`),
      createEl('h3', 'modal-subheading', 'Execution & Verified Results'),
    );

    const hlList = createEl('ul', 'modal-list');
    for (const h of cs.highlights) {
      hlList.appendChild(createEl('li', '', h));
    }
    body.appendChild(hlList);

    if (cs.evidenceSnippets?.length) {
      body.appendChild(createEl('h3', 'modal-subheading', 'Evidence & Detection Commands'));
      body.appendChild(createEl('pre', 'code-pre', cs.evidenceSnippets.join('\n')));
    }

    dialog.append(head, body);
    if (cs.repoUrl && isSafeExternalUrl(cs.repoUrl)) {
      const foot = createEl('div', 'wb-card__foot');
      foot.appendChild(createSafeLink(cs.repoUrl, 'nb-btn nb-btn--sm nb-btn--gold', 'Open GitHub Repository ↗'));
      dialog.appendChild(foot);
    }
    root.append(backdrop, dialog);
    root.hidden = false;
    document.body.classList.add('is-modal-open');
    closeBtn.focus();
  }

  openWriteupModal(wu, openerEl) {
    const root = this.roots.detailModalRoot;
    if (!root) {
      return;
    }
    this.lastOpener = openerEl;
    root.textContent = '';

    const backdrop = createEl('div', 'modal-backdrop');
    backdrop.addEventListener('click', () => this.closeDetailModal());

    const dialog = createEl('div', 'modal-panel');
    const head = createEl('div', 'modal-head');
    const titleGroup = createEl('div');
    titleGroup.append(
      createEl('span', 'wb-eyebrow', `${wu.id} · ${wu.categoryLabel} · ${wu.platform}`),
      createEl('h2', 'modal-title', wu.title),
    );
    const closeBtn = createEl('button', 'nb-btn nb-btn--sm', '✕ Close');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => this.closeDetailModal());
    head.append(titleGroup, closeBtn);

    const body = createEl('div', 'modal-list');
    body.appendChild(createEl('p', 'wb-card__body', wu.hook));

    const toolBar = createEl('div', 'tag-row');
    for (const t of wu.tools) {
      toolBar.appendChild(createEl('span', 'tech-tag', t));
    }
    body.appendChild(toolBar);

    body.appendChild(createEl('h3', 'modal-subheading', 'Investigation Steps & Methodology'));
    const steps = createEl('ol', 'modal-steps');
    for (const s of wu.steps) {
      steps.appendChild(createEl('li', '', s));
    }
    body.appendChild(steps);

    body.appendChild(createEl('h3', 'modal-subheading', 'SOC / DFIR Takeaway'));
    body.appendChild(createEl('p', 'modal-takeaway', wu.takeaway));

    dialog.append(head, body);
    root.append(backdrop, dialog);
    root.hidden = false;
    document.body.classList.add('is-modal-open');
    closeBtn.focus();
  }

  openCertificateModal(cert, openerEl) {
    const root = this.roots.detailModalRoot;
    if (!root) {
      return;
    }
    this.lastOpener = openerEl;
    root.textContent = '';

    const backdrop = createEl('div', 'modal-backdrop');
    backdrop.addEventListener('click', () => this.closeDetailModal());

    const dialog = createEl('div', 'modal-panel modal-panel--cert');
    const head = createEl('div', 'modal-head');
    const titleGroup = createEl('div');
    titleGroup.append(
      createEl('span', 'wb-eyebrow', `${cert.badge} · ${cert.date}`),
      createEl('h2', 'modal-title', cert.title),
      createEl('p', 'wb-card__sub', cert.issuer),
    );
    const closeBtn = createEl('button', 'nb-btn nb-btn--sm', '✕ Close');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => this.closeDetailModal());
    head.append(titleGroup, closeBtn);

    const frame = createEl('div', 'cert-modal-frame');
    if (isSafeExternalUrl(cert.imagePath, { allowRelativeAsset: true })) {
      const img = document.createElement('img');
      img.className = 'cert-modal-img';
      img.src = cert.imagePath;
      img.alt = `${cert.title} full certificate preview`;
      img.decoding = 'async';
      frame.appendChild(img);
    }

    const foot = createEl('div', 'wb-card__foot cert-modal-foot');
    const actionRow = createEl('div', 'cert-foot-links');
    if (cert.pdfPath && isSafeExternalUrl(cert.pdfPath, { allowRelativeAsset: true })) {
      actionRow.appendChild(
        createSafeLink(cert.pdfPath, 'nb-btn nb-btn--sm nb-btn--gold', 'Open Original PDF ↗', {
          allowRelativeAsset: true,
          openInNewTab: true,
        }),
      );
    } else if (cert.imagePath && isSafeExternalUrl(cert.imagePath, { allowRelativeAsset: true })) {
      actionRow.appendChild(
        createSafeLink(cert.imagePath, 'nb-btn nb-btn--sm nb-btn--gold', 'Open Full Image ↗', {
          allowRelativeAsset: true,
          openInNewTab: true,
        }),
      );
    }
    if (cert.verifyUrl && isSafeExternalUrl(cert.verifyUrl)) {
      actionRow.appendChild(createSafeLink(cert.verifyUrl, 'nb-btn nb-btn--sm', 'Verify on Coursera ↗'));
    }
    foot.append(createEl('span', 'muted-note', 'Press Esc or click outside to close'), actionRow);

    dialog.append(head, frame, foot);
    root.append(backdrop, dialog);
    root.hidden = false;
    document.body.classList.add('is-modal-open');
    closeBtn.focus();
  }

  closeDetailModal() {
    const root = this.roots.detailModalRoot;
    if (!root || root.hidden) {
      return;
    }
    root.hidden = true;
    document.body.classList.remove('is-modal-open');
    this.lastOpener?.focus?.();
  }

  initCvModalShell() {
    const root = this.roots.cvModalRoot;
    if (!root) {
      return;
    }
    root.textContent = '';

    const backdrop = createEl('div', 'modal-backdrop');
    backdrop.addEventListener('click', () => this.closeCvModal());

    const panel = createEl('div', 'cv-modal-panel');
    const bar = createEl('div', 'cv-modal-toolbar');
    bar.appendChild(createEl('span', 'wb-eyebrow', '1-PAGE A4 RESUME // ATS-FRIENDLY PRINT PREVIEW'));

    const actions = createEl('div', 'cv-modal-actions');
    const printBtn = createEl('button', 'nb-btn nb-btn--sm nb-btn--gold', 'Print / Save PDF');
    printBtn.type = 'button';
    printBtn.addEventListener('click', () => {
      if (typeof window !== 'undefined' && typeof window.print === 'function') {
        window.print();
      }
    });

    const fullTabLink = createSafeLink(
      this.data.profile.links.cvPage,
      'nb-btn nb-btn--sm',
      'Standalone A4 Page ↗',
      { allowRelativeHtml: true },
    );

    const closeBtn = createEl('button', 'nb-btn nb-btn--sm', '✕ Close');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => this.closeCvModal());
    this.cvCloseBtn = closeBtn;

    actions.append(printBtn, fullTabLink, closeBtn);
    bar.appendChild(actions);

    const sheetWrap = createEl('div', 'cv-modal-sheet-wrap');
    renderCvSheet(sheetWrap, this.data);

    panel.append(bar, sheetWrap);
    root.append(backdrop, panel);
  }

  openCvModal(openerEl = null) {
    const root = this.roots.cvModalRoot;
    if (!root) {
      return;
    }
    this.lastOpener = openerEl;
    root.hidden = false;
    document.body.classList.add('is-modal-open');
    this.cvCloseBtn?.focus();
  }

  closeCvModal() {
    const root = this.roots.cvModalRoot;
    if (!root || root.hidden) {
      return;
    }
    root.hidden = true;
    document.body.classList.remove('is-modal-open');
    this.lastOpener?.focus?.();
  }
}
