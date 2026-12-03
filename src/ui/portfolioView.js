import { createEl, createSafeLink, isSafeExternalUrl } from '../utils/security.js';
import {
  analyzeBeaconIntervals,
  computeSha256Hex,
  computeShannonEntropy,
  decodeTransform,
  detectMagicSignature,
  extractAndDefangIocs,
} from '../utils/socTools.js';
import { PORTFOLIO_DATA } from '../data/portfolioData.js';
import { renderCvSheet } from './cvView.js';

const STORAGE_KEY = 'kh4nhtu0n9_soc_workbench_v1';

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

const TOOL_CODES = {
  'ioc-defang': 'IO',
  'dns-entropy': 'H(x)',
  'beacon-cv': 'CV',
  'cyber-decode': '0x',
  'file-inspect': '#256',
  'dfir-cmds': '$_',
};

/**
 * Safely reads persisted recent & pinned items from localStorage.
 * @returns {{ recent: Array<{ id: string, title: string, kind: string }>, favorites: string[] }}
 */
function loadSavedState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { recent: [], favorites: ['ioc-defang', 'CASE-01'] };
    }
    const parsed = JSON.parse(raw);
    return {
      recent: Array.isArray(parsed.recent) ? parsed.recent.slice(0, 6) : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites.slice(0, 12) : [],
    };
  } catch {
    return { recent: [], favorites: ['ioc-defang', 'CASE-01'] };
  }
}

/**
 * Persists workbench recent & pinned items locally in the browser.
 * @param {{ recent: Array<{ id: string, title: string, kind: string }>, favorites: string[] }} state
 */
function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

/**
 * Interactive SOC Analyst Workbench & Portfolio controller.
 */
export class PortfolioView {
  /**
   * @param {{
   *   shellRoot: HTMLElement | null,
   *   sidebarRoot: HTMLElement | null,
   *   sidebarBackdrop: HTMLElement | null,
   *   heroRoot: HTMLElement | null,
   *   workbenchRoot: HTMLElement | null,
   *   activityRoot: HTMLElement | null,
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

    const saved = loadSavedState();
    this.recentItems = saved.recent;
    this.favorites = new Set(saved.favorites);

    this.activeToolId = 'ioc-defang';
    this.activeCaseCat = 'all';
    this.activeWuCat = 'all';
    this.wuSearchQuery = '';
    this.lastOpener = null;

    this.dropResultEl = null;
    this.pasteBoxEl = null;
    this.pasteTextareaEl = null;
    this.toolButtons = new Map();
    this.toolRunnerEl = null;
    this.caseGridEl = null;
    this.caseFilterButtons = new Map();
    this.wuGridEl = null;
    this.wuCountEl = null;
    this.wuFilterButtons = new Map();

    this.renderSidebar();
    this.renderHero();
    this.renderSocWorkbench();
    this.renderActivityStrip();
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
    for (const tool of this.data.socTools) {
      entries.push({
        id: tool.id,
        title: tool.name,
        kind: 'SOC TOOL',
        action: () => {
          this.selectTool(tool.id);
          document.getElementById('soc-workbench')?.scrollIntoView({ behavior: 'smooth' });
        },
      });
    }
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
    entries.push({
      id: 'cv-a4',
      title: 'Open 1-Page A4 CV / Printable Resume',
      kind: 'RESUME',
      action: () => this.openCvModal(document.body),
    });
    return entries;
  }

  recordRecent(id, title, kind) {
    this.recentItems = [{ id, title, kind }, ...this.recentItems.filter((x) => x.id !== id)].slice(0, 6);
    saveState({ recent: this.recentItems, favorites: [...this.favorites] });
    this.renderActivityStrip();
  }

  toggleFavorite(id) {
    if (this.favorites.has(id)) {
      this.favorites.delete(id);
    } else {
      this.favorites.add(id);
    }
    saveState({ recent: this.recentItems, favorites: [...this.favorites] });
    this.renderSocWorkbench();
    this.renderActivityStrip();
    this.filterCaseStudies(this.activeCaseCat);
    this.renderWriteupCards();
  }

  makeStarButton(id, label) {
    const starred = this.favorites.has(id);
    const btn = createEl('button', starred ? 'star-btn is-starred' : 'star-btn', starred ? '★' : '☆');
    btn.type = 'button';
    btn.title = starred ? `Unpin ${label}` : `Pin ${label} to Favorites`;
    btn.setAttribute('aria-label', btn.title);
    btn.setAttribute('aria-pressed', String(starred));
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      this.toggleFavorite(id);
    });
    return btn;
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
    const leftText = createEl('span', '', 'Search everything');
    const kbdWrap = createEl('span', 'sb-search-trigger__keys');
    kbdWrap.append(createEl('kbd', '', '⌘'), createEl('kbd', '', 'K'));
    searchBtn.append(leftText, kbdWrap);
    searchBtn.addEventListener('click', () => {
      this.closeMobileSidebar();
      this.openCommandPalette();
    });
    sb.appendChild(searchBtn);

    // Primary nav
    const topNav = createEl('nav', 'sb-nav-group');
    topNav.setAttribute('aria-label', 'Workbench primary views');
    const topLinks = [
      { id: '#hero-section', label: 'Workbench Home', badge: 'HM', tone: 'tone-amber', active: true },
      { id: '#soc-workbench', label: 'SOC Quick Tools', badge: 'TL', tone: 'tone-indigo', count: `${this.data.socTools.length} >` },
      { id: '#activity-strip', label: 'Recent & Favorites', badge: '★', tone: 'tone-coral', count: `${this.favorites.size} >` },
    ];
    for (const item of topLinks) {
      const a = createEl('a', item.active ? 'sb-link is-active' : 'sb-link');
      a.href = item.id;
      const left = createEl('span', 'sb-link__left');
      left.append(createEl('span', `sb-badge-icon ${item.tone}`, item.badge), createEl('span', '', item.label));
      a.appendChild(left);
      if (item.count) {
        a.appendChild(createEl('span', 'sb-link__right', item.count));
      }
      a.addEventListener('click', () => this.closeMobileSidebar());
      topNav.appendChild(a);
    }
    sb.appendChild(topNav);

    // Portfolio Index Tree
    const catNav = createEl('nav', 'sb-nav-group');
    catNav.setAttribute('aria-label', 'Portfolio categories');
    catNav.appendChild(createEl('span', 'sb-section-label', 'DOSSIER SECTIONS'));
    const categories = [
      { href: '#case-studies', label: 'Case Studies', code: 'CS', tone: 'tone-blue', count: `${this.data.caseStudies.length} >` },
      { href: '#ctf-writeups', label: 'CTF Write-ups', code: 'WU', tone: 'tone-emerald', count: `${this.data.writeups.length} >` },
      { href: '#network-labs', label: 'Network Labs', code: 'NW', tone: 'tone-teal', count: '20+ >' },
      { href: '#skills-matrix', label: 'Skills Matrix', code: 'SK', tone: 'tone-indigo', count: `${this.data.skillGroups.length} >` },
      { href: '#credentials', label: 'Certs & Honors', code: 'CR', tone: 'tone-amber', count: '8 >' },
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

    // LEFT COLUMN
    const left = createEl('div', 'hero-left');

    const badges = createEl('div', 'hero-badges');
    badges.append(
      createEl('span', 'pill-dark', `● ${profile.handle} · ${profile.studentId}`),
      createEl('span', 'pill-gold', `GPA ${profile.gpa} · 2× HONORABLE`),
    );
    left.appendChild(badges);

    const h1 = createEl('h1', 'hero-mega-title');
    h1.append(
      document.createTextNode('DETECT. INVESTIGATE.'),
      document.createElement('br'),
      document.createTextNode('RIGHT IN YOUR '),
      createEl('span', 'hl-gold', 'BROWSER.'),
    );
    left.appendChild(h1);

    left.appendChild(
      createEl(
        'p',
        'hero-sub',
        `${profile.fullName} — SOC Analyst Intern Portfolio. PCAP telemetry, digital forensics write-ups, and live client-side triage tools. Nothing leaves this device.`,
      ),
    );

    const btnRow = createEl('div', 'hero-btn-row');
    const cvBtn = createEl('button', 'nb-btn nb-btn--gold', 'View 1-Page A4 CV');
    cvBtn.type = 'button';
    cvBtn.addEventListener('click', () => this.openCvModal(cvBtn));

    const casesLink = createEl('a', 'nb-btn', 'Inspect Case Studies →');
    casesLink.href = '#case-studies';

    const emailLink = createSafeLink(`mailto:${profile.email}`, 'nb-btn', 'Contact Me', { allowMailto: true });
    btnRow.append(cvBtn, casesLink, emailLink);
    left.appendChild(btnRow);

    // YELLOW STRIPED INTERACTIVE DROPZONE
    const dropCard = createEl('div', 'dropzone-card');
    const dzTop = createEl('div', 'dropzone-top');
    dzTop.append(createEl('span', 'dropzone-plus', '+'), createEl('span', 'dropzone-tag', 'UNIVERSAL SOC TRIAGE'));

    dropCard.append(
      dzTop,
      createEl('h2', 'dropzone-title', 'DROP OR PASTE IOC / LOG / FILE'),
      createEl('p', 'dropzone-desc', 'Computes SHA-256, magic bytes, Shannon entropy & extracts defanged IOCs locally.'),
    );

    const formats = createEl('div', 'format-chips');
    for (const fmt of ['LOG', 'PCAP', 'HEX', 'BASE64', 'JSON', 'HASH', 'EVTX', 'PNG']) {
      formats.appendChild(createEl('span', 'format-chip', fmt));
    }
    dropCard.appendChild(formats);

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.hidden = true;
    fileInput.addEventListener('change', () => {
      const f = fileInput.files?.[0];
      if (f) {
        this.triageLocalFile(f);
      }
      fileInput.value = '';
    });

    const dzActions = createEl('div', 'dropzone-actions');
    const chooseBtn = createEl('button', 'nb-btn nb-btn--dark nb-btn--sm', 'Choose file');
    chooseBtn.type = 'button';
    chooseBtn.addEventListener('click', () => fileInput.click());

    const pasteToggleBtn = createEl('button', 'nb-btn nb-btn--light nb-btn--sm', 'Paste Text / IOC');
    pasteToggleBtn.type = 'button';
    pasteToggleBtn.addEventListener('click', () => this.togglePasteBox(true));

    const sampleBtn = createEl('button', 'nb-btn nb-btn--light nb-btn--sm', 'Load IAO202 Sample');
    sampleBtn.type = 'button';
    sampleBtn.addEventListener('click', () => {
      this.togglePasteBox(true, this.data.socTools[0].sampleInput);
      this.triageRawText(this.data.socTools[0].sampleInput, 'IAO202 Sample Log');
    });

    dzActions.append(
      chooseBtn,
      pasteToggleBtn,
      sampleBtn,
      createEl('span', 'dropzone-local-note', '○ NOTHING LEAVES THIS DEVICE'),
    );
    dropCard.append(fileInput, dzActions);

    this.pasteBoxEl = createEl('div', 'dropzone-paste-area');
    this.pasteBoxEl.hidden = true;
    this.pasteTextareaEl = document.createElement('textarea');
    this.pasteTextareaEl.className = 'dropzone-textarea';
    this.pasteTextareaEl.placeholder = 'Paste raw log, URLs, IPs, domains, or SHA-256 hashes...';
    const pasteBar = createEl('div', 'dropzone-actions');
    const runTriageBtn = createEl('button', 'nb-btn nb-btn--gold nb-btn--sm', 'Analyze Locally →');
    runTriageBtn.type = 'button';
    runTriageBtn.addEventListener('click', () => {
      this.triageRawText(this.pasteTextareaEl.value, 'Pasted Snippet');
    });
    const closePasteBtn = createEl('button', 'nb-btn nb-btn--sm', 'Hide');
    closePasteBtn.type = 'button';
    closePasteBtn.addEventListener('click', () => this.togglePasteBox(false));
    pasteBar.append(runTriageBtn, closePasteBtn);
    this.pasteBoxEl.append(this.pasteTextareaEl, pasteBar);
    dropCard.appendChild(this.pasteBoxEl);

    this.dropResultEl = createEl('div', 'dropzone-result');
    this.dropResultEl.hidden = true;
    dropCard.appendChild(this.dropResultEl);

    // Drag & Drop handlers
    for (const evName of ['dragenter', 'dragover']) {
      dropCard.addEventListener(evName, (ev) => {
        ev.preventDefault();
        dropCard.classList.add('is-dragover');
      });
    }
    for (const evName of ['dragleave', 'drop']) {
      dropCard.addEventListener(evName, (ev) => {
        ev.preventDefault();
        dropCard.classList.remove('is-dragover');
      });
    }
    dropCard.addEventListener('drop', (ev) => {
      const f = ev.dataTransfer?.files?.[0];
      if (f) {
        this.triageLocalFile(f);
      }
    });

    left.appendChild(dropCard);

    // 3 KPI Counters
    const kpis = createEl('div', 'kpi-strip');
    const kpiItems = [
      { label: 'CYLAB SOLVES', val: '88' },
      { label: 'CTF WRITE-UPS', val: '25+' },
      { label: 'SERVER UPLOADS', val: '0' },
    ];
    for (const k of kpiItems) {
      const box = createEl('div', 'kpi-box');
      box.append(createEl('span', 'kpi-box__label', k.label), createEl('strong', 'kpi-box__val', k.val));
      kpis.appendChild(box);
    }
    left.appendChild(kpis);

    // RIGHT COLUMN: Dossier Module Grid (Sponsored-slots style)
    const right = createEl('div', 'hero-right');
    const bar = createEl('div', 'hero-dir-bar');
    bar.append(createEl('strong', '', 'VERIFIED DOSSIER · FPTU SE211449'), createEl('span', 'muted-note', 'Jump directly to proof'));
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

  togglePasteBox(open, prefill = null) {
    if (!this.pasteBoxEl) {
      return;
    }
    this.pasteBoxEl.hidden = !open;
    if (open && this.pasteTextareaEl) {
      if (prefill !== null) {
        this.pasteTextareaEl.value = prefill;
      }
      this.pasteTextareaEl.focus();
    }
  }

  async triageLocalFile(file) {
    if (!this.dropResultEl) {
      return;
    }
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const [sha256, magic] = await Promise.all([
      computeSha256Hex(buf),
      Promise.resolve(detectMagicSignature(bytes)),
    ]);

    const lines = [
      `FILE: ${file.name} (${file.size.toLocaleString()} bytes)`,
      `MAGIC: ${magic.detectedType} [${magic.hexHeader || 'empty'}]`,
      `SHA-256: ${sha256}`,
    ];

    // If small text/log file, also run IOC extraction locally
    if (file.size <= 512 * 1024 && magic.detectedType.startsWith('Plaintext')) {
      const text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
      const iocs = extractAndDefangIocs(text);
      lines.push(`IOCs FOUND: ${iocs.total} (${iocs.ips.length} IPs, ${iocs.domains.length} domains, ${iocs.urls.length} URLs)`);
    }

    this.dropResultEl.textContent = '';
    for (const ln of lines) {
      this.dropResultEl.appendChild(createEl('div', '', ln));
    }
    this.dropResultEl.hidden = false;
    this.recordRecent(`file:${file.name}`, `${file.name} (${magic.detectedType})`, 'LOCAL TRIAGE');
  }

  triageRawText(rawText, label) {
    if (!this.dropResultEl) {
      return;
    }
    const text = String(rawText || '').trim();
    if (!text) {
      this.dropResultEl.textContent = 'Paste a log line, domain, or IOC snippet first.';
      this.dropResultEl.hidden = false;
      return;
    }
    const iocs = extractAndDefangIocs(text);
    const firstToken = text.split(/\s+/)[0] || '';
    const ent = computeShannonEntropy(firstToken);

    this.dropResultEl.textContent = '';
    this.dropResultEl.append(
      createEl('div', '', `SOURCE: ${label} (${text.length} chars)`),
      createEl('div', '', `DEFANGED IOCs (${iocs.total}): ${[...iocs.ips, ...iocs.domains, ...iocs.urls].slice(0, 4).join(' · ') || 'None detected'}`),
      createEl('div', '', `FIRST TOKEN ENTROPY: ${ent.entropy} bits/char (len=${ent.length})${ent.flagged ? ' [FLAGGED: ' + ent.reasons.join(', ') + ']' : ''}`),
    );
    this.dropResultEl.hidden = false;
    this.recordRecent('triage:snippet', `${label} (${iocs.total} IOCs)`, 'LOCAL TRIAGE');
  }

  renderSocWorkbench() {
    const root = this.roots.workbenchRoot;
    if (!root) {
      return;
    }
    root.textContent = '';

    const head = createEl('div', 'wb-sec-head');
    const left = createEl('div');
    left.append(
      createEl('span', 'wb-eyebrow', 'QUICK ACTIONS · 100% CLIENT-SIDE SOC TOOLS'),
      createEl('h2', 'wb-sec-title', 'Interactive Blue Team & DFIR Utilities'),
      createEl(
        'p',
        'wb-sec-sub',
        'Run real DFIR calculations directly in-browser (IOC defanging, IAO202 DNS entropy, C2 beacon CV, Base64/Hex/XOR decoding, and SHA-256 magic inspection).',
      ),
    );
    head.appendChild(left);
    root.appendChild(head);

    const grid = createEl('div', 'quick-grid');
    this.toolButtons.clear();

    for (const tool of this.data.socTools) {
      const cardBtn = createEl('div', tool.id === this.activeToolId ? 'quick-btn is-active' : 'quick-btn');
      cardBtn.setAttribute('role', 'button');
      cardBtn.tabIndex = 0;

      const leftWrap = createEl('div', 'quick-btn__left');
      leftWrap.append(
        createEl('span', `icon-sq tone-${tool.tone}`, TOOL_CODES[tool.id] || 'TL'),
        createEl('span', 'quick-btn__name', tool.shortLabel),
      );

      cardBtn.append(leftWrap, this.makeStarButton(tool.id, tool.shortLabel));
      cardBtn.addEventListener('click', () => this.selectTool(tool.id));
      cardBtn.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          this.selectTool(tool.id);
        }
      });

      this.toolButtons.set(tool.id, cardBtn);
      grid.appendChild(cardBtn);
    }
    root.appendChild(grid);

    this.toolRunnerEl = createEl('div', 'tool-runner');
    root.appendChild(this.toolRunnerEl);
    this.renderActiveToolRunner();
  }

  selectTool(toolId) {
    this.activeToolId = toolId;
    for (const [id, btn] of this.toolButtons.entries()) {
      btn.classList.toggle('is-active', id === toolId);
    }
    const tool = this.data.socTools.find((t) => t.id === toolId);
    if (tool) {
      this.recordRecent(tool.id, tool.name, 'SOC TOOL');
    }
    this.renderActiveToolRunner();
  }

  renderActiveToolRunner() {
    if (!this.toolRunnerEl) {
      return;
    }
    this.toolRunnerEl.textContent = '';

    const tool = this.data.socTools.find((t) => t.id === this.activeToolId) || this.data.socTools[0];

    const head = createEl('div', 'tool-runner__head');
    const titles = createEl('div');
    titles.append(
      createEl('h3', 'tool-runner__title', tool.name),
      createEl('p', 'tool-runner__desc', tool.description),
    );
    head.append(titles, createEl('span', 'mono-tag', 'CLIENT-SIDE ONLY'));
    this.toolRunnerEl.appendChild(head);

    if (tool.id === 'dfir-cmds') {
      const list = createEl('div', 'mini-item-list');
      for (const p of tool.presets) {
        const row = createEl('div', 'tool-runner__head');
        const label = createEl('strong', '', p.label);
        const copyBtn = createEl('button', 'nb-btn nb-btn--sm', 'Copy Command');
        copyBtn.type = 'button';
        copyBtn.addEventListener('click', () => {
          navigator.clipboard?.writeText(p.cmd);
          copyBtn.textContent = 'Copied!';
          setTimeout(() => {
            copyBtn.textContent = 'Copy Command';
          }, 1200);
        });
        row.append(label, copyBtn);
        const pre = createEl('pre', 'tool-output', p.cmd);
        list.append(row, pre);
      }
      this.toolRunnerEl.appendChild(list);
      return;
    }

    if (tool.id === 'file-inspect') {
      const controls = createEl('div', 'tool-runner__controls');
      const fileInp = document.createElement('input');
      fileInp.type = 'file';
      fileInp.className = 'tool-input';
      const out = createEl('pre', 'tool-output', 'Select any local file above to compute SHA-256 and magic-byte header locally.');
      fileInp.addEventListener('change', async () => {
        const f = fileInp.files?.[0];
        if (!f) {
          return;
        }
        const buf = await f.arrayBuffer();
        const sha = await computeSha256Hex(buf);
        const magic = detectMagicSignature(new Uint8Array(buf));
        out.textContent = [
          `File Name : ${f.name}`,
          `Byte Size : ${f.size.toLocaleString()} bytes`,
          `Signature : ${magic.detectedType}`,
          `Header Hex: ${magic.hexHeader}`,
          `SHA-256   : ${sha}`,
        ].join('\n');
      });
      controls.appendChild(fileInp);
      this.toolRunnerEl.append(controls, out);
      return;
    }

    const inputEl = document.createElement('textarea');
    inputEl.className = 'tool-textarea';
    inputEl.value = tool.sampleInput || '';
    const outputEl = createEl('pre', 'tool-output');

    const controls = createEl('div', 'tool-runner__controls');
    let modeSelect = null;
    let keyInput = null;

    if (tool.id === 'cyber-decode') {
      modeSelect = document.createElement('select');
      modeSelect.className = 'tool-select';
      for (const [val, label] of [
        ['xor', 'XOR Decrypt (Base64/Text)'],
        ['base64-decode', 'Base64 Decode'],
        ['base64-encode', 'Base64 Encode'],
        ['hex-decode', 'Hex -> UTF-8'],
        ['rot13', 'ROT13 Cipher'],
        ['url-decode', 'URL Decode'],
      ]) {
        const opt = document.createElement('option');
        opt.value = val;
        opt.textContent = label;
        modeSelect.appendChild(opt);
      }
      keyInput = document.createElement('input');
      keyInput.type = 'text';
      keyInput.className = 'tool-input';
      keyInput.placeholder = 'XOR key (e.g. 43419304)';
      keyInput.value = tool.sampleKey || '';
      controls.append(modeSelect, keyInput);
    }

    const executeTool = () => {
      const val = inputEl.value;
      if (tool.id === 'ioc-defang') {
        const res = extractAndDefangIocs(val);
        outputEl.textContent = [
          `Total Indicators: ${res.total}`,
          `IPs     (${res.ips.length}): ${res.ips.join(', ') || '-'}`,
          `Domains (${res.domains.length}): ${res.domains.join(', ') || '-'}`,
          `URLs    (${res.urls.length}): ${res.urls.join(', ') || '-'}`,
          `SHA-256 (${res.sha256.length}): ${res.sha256.join(', ') || '-'}`,
          `MD5     (${res.md5.length}): ${res.md5.join(', ') || '-'}`,
        ].join('\n');
      } else if (tool.id === 'dns-entropy') {
        const lines = val.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        outputEl.textContent = lines.length === 0
          ? 'Enter domain/subdomain strings (one per line).'
          : lines.map((line) => {
              const r = computeShannonEntropy(line);
              const badge = r.flagged ? `[FLAGGED: ${r.reasons.join(' + ')}]` : '[NORMAL]';
              return `${badge} H=${r.entropy} bits/char · len=${r.length} · ${line}`;
            }).join('\n');
      } else if (tool.id === 'beacon-cv') {
        const r = analyzeBeaconIntervals(val);
        outputEl.textContent = r.error
          ? `Error: ${r.error}`
          : [
              `Intervals Evaluated : ${r.count}`,
              `Mean Δt             : ${r.mean} s`,
              `Std Deviation (σ)   : ${r.std} s`,
              `Coeff of Variation  : ${r.cv}`,
              `Detection Verdict   : ${r.isPeriodicBeacon ? 'PERIODIC C2 BEACON DETECTED (CV < 0.01)' : 'Variable / Human-like Timing (CV >= 0.01)'}`,
            ].join('\n');
      } else if (tool.id === 'cyber-decode') {
        outputEl.textContent = decodeTransform(modeSelect.value, val, keyInput.value);
      }
    };

    const runBtn = createEl('button', 'nb-btn nb-btn--gold nb-btn--sm', 'Run Analysis');
    runBtn.type = 'button';
    runBtn.addEventListener('click', executeTool);

    const sampleBtn = createEl('button', 'nb-btn nb-btn--sm', 'Reset Sample');
    sampleBtn.type = 'button';
    sampleBtn.addEventListener('click', () => {
      inputEl.value = tool.sampleInput || '';
      if (keyInput) {
        keyInput.value = tool.sampleKey || '';
      }
      executeTool();
    });

    const copyOutBtn = createEl('button', 'nb-btn nb-btn--sm', 'Copy Result');
    copyOutBtn.type = 'button';
    copyOutBtn.addEventListener('click', () => {
      navigator.clipboard?.writeText(outputEl.textContent || '');
    });

    controls.append(runBtn, sampleBtn, copyOutBtn);
    inputEl.addEventListener('input', executeTool);
    modeSelect?.addEventListener('change', executeTool);
    keyInput?.addEventListener('input', executeTool);

    this.toolRunnerEl.append(controls, inputEl, outputEl);
    executeTool();
  }

  renderActivityStrip() {
    const root = this.roots.activityRoot;
    if (!root) {
      return;
    }
    root.textContent = '';

    const grid = createEl('div', 'activity-grid');

    // Left: Recent Inspections
    const recentBox = createEl('div', 'dashed-panel');
    const rHead = createEl('div', 'wb-card__top');
    rHead.append(createEl('span', 'wb-eyebrow', 'RECENT TRIAGE & INSPECTIONS'), createEl('span', 'muted-note', 'LOCAL BROWSER STATE'));
    recentBox.appendChild(rHead);

    if (this.recentItems.length === 0) {
      recentBox.append(
        createEl('strong', '', 'NOTHING INSPECTED YET'),
        createEl(
          'p',
          'wb-card__sub',
          'Local files you drop, SOC tools you run, and Case Studies or Write-ups you inspect appear here.',
        ),
      );
    } else {
      const list = createEl('div', 'mini-item-list');
      for (const item of this.recentItems) {
        const btn = createEl('button', 'mini-item-btn');
        btn.type = 'button';
        btn.append(createEl('span', '', item.title), createEl('span', 'mono-tag', item.kind));
        btn.addEventListener('click', () => this.openItemById(item.id, btn));
        list.appendChild(btn);
      }
      recentBox.appendChild(list);
    }

    // Right: Pinned Favorites
    const favBox = createEl('div', 'solid-panel');
    const fHead = createEl('div', 'wb-card__top');
    fHead.append(createEl('span', 'wb-eyebrow', 'PINNED FAVORITES'), createEl('span', 'mono-tag', `${this.favorites.size} PINNED`));
    favBox.appendChild(fHead);

    if (this.favorites.size === 0) {
      favBox.append(
        createEl('strong', '', '☆ PIN YOUR FAVORITES'),
        createEl('p', 'wb-card__sub', 'Tap ☆ on any SOC tool, Case Study, or Write-up to keep quick shortcuts pinned here.'),
      );
    } else {
      const list = createEl('div', 'mini-item-list');
      for (const id of this.favorites) {
        const meta = this.resolveItemMeta(id);
        if (!meta) {
          continue;
        }
        const btn = createEl('button', 'mini-item-btn');
        btn.type = 'button';
        btn.append(createEl('span', '', `★ ${meta.title}`), createEl('span', 'mono-tag', meta.kind));
        btn.addEventListener('click', () => this.openItemById(id, btn));
        list.appendChild(btn);
      }
      favBox.appendChild(list);
    }

    grid.append(recentBox, favBox);
    root.appendChild(grid);
  }

  resolveItemMeta(id) {
    const tool = this.data.socTools.find((t) => t.id === id);
    if (tool) {
      return { title: tool.shortLabel, kind: 'TOOL' };
    }
    const cs = this.data.caseStudies.find((c) => c.id === id);
    if (cs) {
      return { title: cs.cvTitle || cs.title, kind: cs.id };
    }
    const wu = this.data.writeups.find((w) => w.id === id);
    if (wu) {
      return { title: wu.title, kind: wu.id };
    }
    return null;
  }

  openItemById(id, openerEl) {
    const tool = this.data.socTools.find((t) => t.id === id);
    if (tool) {
      this.selectTool(tool.id);
      document.getElementById('soc-workbench')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const cs = this.data.caseStudies.find((c) => c.id === id);
    if (cs) {
      this.openCaseDetailModal(cs, openerEl);
      return;
    }
    const wu = this.data.writeups.find((w) => w.id === id);
    if (wu) {
      this.openWriteupModal(wu, openerEl);
    }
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
      top.append(createEl('span', 'mono-tag', `${cs.id} · ${cs.categoryLabel}`));
      const topRight = createEl('div', 'wb-card__top-right');
      topRight.append(createEl('span', 'muted-note', cs.timeframe), this.makeStarButton(cs.id, cs.id));
      top.appendChild(topRight);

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
      this.wuGridEl.appendChild(createEl('p', 'dashed-panel', `No write-ups matched "${this.wuSearchQuery}".`));
      return;
    }

    for (const wu of filtered) {
      const card = createEl('article', 'wb-card');
      const top = createEl('div', 'wb-card__top');
      top.append(createEl('span', 'mono-tag', `${wu.id} · ${wu.categoryLabel}`));
      top.appendChild(this.makeStarButton(wu.id, wu.id));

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
      li.append(createEl('strong', '', h.title), createEl('span', 'cred-item__meta', `${h.issuer} · ${h.date}`));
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
      row.append(createEl('strong', '', c.title), createSafeLink(c.verifyUrl, 'inline-link', 'Verify ↗'));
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
      }
      li.append(row, createEl('span', 'cred-item__meta', `${act.role} · ${act.date}`));
      aList.appendChild(li);
    }
    acts.appendChild(aList);

    grid.append(edu, certs, acts);
    root.appendChild(grid);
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
    input.placeholder = 'Jump to any SOC tool, Case Study, Write-up, or 1-Page CV...';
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
    this.recordRecent(cs.id, cs.cvTitle || cs.title, 'CASE STUDY');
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
    this.recordRecent(wu.id, wu.title, 'WRITE-UP');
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
