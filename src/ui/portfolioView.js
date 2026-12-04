import { createEl, createSafeLink, isSafeExternalUrl } from '../utils/security.js?v=pf37';
import { PORTFOLIO_DATA, getCertificateGalleryItems } from '../data/portfolioData.js?v=pf37';
import { renderCvSheet } from './cvView.js?v=pf37';
import { ScrollRevealEngine } from './motionEngine.js?v=pf37';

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
  { id: 'all', label: 'All (10)' },
  { id: 'cisco', label: 'Cisco / Credly (3)' },
  { id: 'coursera', label: 'Coursera (4)' },
  { id: 'honor', label: 'FPTU & Club (3)' },
];

const MILESTONES = Object.freeze([
  {
    date: 'Nov 14, 2026',
    text: 'Earned Cisco CyberOps Associate via FPT University Networking Academy.',
    href: 'https://www.credly.com/badges/e4d6dc8c-55d8-4e4a-908f-46d40d48c456',
    linkLabel: 'Credly ↗',
  },
  {
    date: 'Nov 10, 2026',
    text: 'Completed CCNA: Switching, Routing, and Wireless Essentials.',
    href: 'https://www.credly.com/badges/2fd515a7-8320-4faa-aa60-c281b2bda95d',
    linkLabel: 'Credly ↗',
  },
  {
    date: 'Oct 31, 2026',
    text: 'Completed UC San Diego Data Structures & Algorithms Specialization (6 courses) and named Summer 2026 Honorable Student (GPA 8.57).',
    href: 'https://coursera.org/verify/specialization/B7BL6Y586BT8',
    linkLabel: 'Verify ↗',
  },
  {
    date: 'Oct 25, 2026',
    text: 'Received FIA Club Amazing Search Skills certificate; reached 88 solved challenges across 9 paths on CyLab Security Academy.',
    href: 'https://learn.cylabacademy.org/users/kh4nhtu0n9',
    linkLabel: 'CyLab ↗',
  },
  {
    date: 'Jul 2026',
    text: 'Co-authored IEEE technical report on UAV environmental telemetry (IOT102, 91% contribution) & RTL8720DN firmware CWE audit (355 ASan tests).',
    href: 'https://github.com/KH4NHTU0N9/RLT8720dn-MULTI-ATTACK-TOOLS-FOR-WIFI-AND-BLUETOOTH',
    linkLabel: 'GitHub ↗',
  },
]);

/**
 * Appends validated report, demo, slide, and repository links for a case study.
 *
 * @param {HTMLElement} container
 * @param {object} cs
 * @param {boolean} [modalMode]
 * @returns {number} Number of links rendered.
 */
function appendCaseArtifactLinks(container, cs, modalMode = false) {
  const candidates = [
    { href: cs.reportUrl, label: cs.reportLabel || 'Report ↗' },
    { href: cs.demoUrl, label: cs.demoLabel || 'Demo ↗' },
    { href: cs.slidesUrl, label: cs.slidesLabel || 'Slides ↗' },
    ...(Array.isArray(cs.extraLinks) ? cs.extraLinks : []),
    { href: cs.repoUrl, label: modalMode ? 'Open GitHub Repository ↗' : 'GitHub ↗' },
  ];

  let rendered = 0;
  for (const item of candidates) {
    if (!item.href || !isSafeExternalUrl(item.href, { allowRelativeAsset: true })) {
      continue;
    }
    const cls = modalMode ? (rendered === 0 ? 'al-pill al-pill--primary' : 'al-pill') : 'al-tag-btn';
    container.appendChild(
      createSafeLink(item.href, cls, item.label, {
        allowRelativeAsset: true,
        openInNewTab: true,
      }),
    );
    rendered += 1;
  }
  return rendered;
}

/**
 * Minimalist academic one-page portfolio controller modeled after al-folio simplicity.
 */
export class PortfolioView {
  /**
   * @param {{
   *   aboutRoot: HTMLElement | null,
   *   projectsRoot: HTMLElement | null,
   *   writeupsRoot: HTMLElement | null,
   *   credsRoot: HTMLElement | null,
   *   contactRoot: HTMLElement | null,
   *   cmdModalRoot: HTMLElement | null,
   *   detailModalRoot: HTMLElement | null,
   *   cvModalRoot: HTMLElement | null,
   * }} roots
   * @param {typeof PORTFOLIO_DATA} [data]
   */
  constructor(roots, data = PORTFOLIO_DATA) {
    this.roots = roots;
    this.data = data;
    this.revealEngine = new ScrollRevealEngine();

    this.activeCaseCat = 'all';
    this.activeWuCat = 'all';
    this.activeCertCat = 'all';
    this.wuSearchQuery = '';
    this.lastOpener = null;

    this.caseListEl = null;
    this.caseFilterButtons = new Map();
    this.wuListEl = null;
    this.wuCountEl = null;
    this.wuFilterButtons = new Map();
    this.certGridEl = null;
    this.certFilterButtons = new Map();

    this.renderAboutSection();
    this.renderProjectsSection();
    this.renderWriteupsSection();
    this.renderCredentialsSection();
    this.renderContactSection();
    this.initCvModalShell();
    this.bindKeyboardShortcuts();

    this.revealEngine.observeSubtree(document);
  }

  /**
   * Builds unified Cmd+K search index.
   */
  buildSearchIndex() {
    const entries = [];
    for (const cs of this.data.caseStudies) {
      entries.push({
        id: cs.id,
        title: `${cs.id}: ${cs.title}`,
        kind: cs.categoryLabel,
        action: () => this.openCaseDetailModal(cs, document.body),
      });
    }
    for (const wu of this.data.writeups) {
      entries.push({
        id: wu.id,
        title: `${wu.id}: ${wu.title}`,
        kind: wu.categoryLabel,
        action: () => this.openWriteupModal(wu, document.body),
      });
    }
    for (const cert of getCertificateGalleryItems(this.data)) {
      entries.push({
        id: cert.id,
        title: `Cert: ${cert.title}`,
        kind: cert.date,
        action: () => this.openCertificateModal(cert, document.body),
      });
    }
    entries.push(
      {
        id: 'network-labs',
        title: 'NWC303 Cisco Packet Tracer Security Labs (20+)',
        kind: 'Labs',
        action: () => document.getElementById('nwc-labs-block')?.scrollIntoView({ behavior: 'smooth' }),
      },
      {
        id: 'cv-a4',
        title: 'Open 1-Page A4 CV / Printable Resume',
        kind: 'Resume',
        action: () => this.openCvModal(document.body),
      },
    );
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
        }
      }
    });
  }

  renderAboutSection() {
    const root = this.roots.aboutRoot;
    if (!root) {
      return;
    }
    root.textContent = '';

    const { profile } = this.data;

    // Academic Title Header (like dnmduc.github.io)
    const head = createEl('header', 'post-header');
    const h1 = createEl('h1', 'post-title');
    const first = createEl('strong', '', 'Tran');
    h1.append(first, document.createTextNode(' Khanh Tuong'));

    const desc = createEl('p', 'post-desc');
    desc.append(
      document.createTextNode(`${profile.degree}, `),
      createEl('span', 'accent-inline', profile.university),
      document.createTextNode(` · ${profile.targetRole} Candidate.`),
    );
    head.append(h1, desc);
    root.appendChild(head);

    // Two-column Bio + Monospace Quick Profile (like al-folio float layout)
    const bioGrid = createEl('div', 'about-grid');

    const prose = createEl('div', 'about-prose');
    const p1 = createEl('p');
    p1.append(
      document.createTextNode(
        `I am an Information Assurance undergraduate at FPT University Ho Chi Minh City (2025–2029, student ID ${profile.studentId}) with a current GPA of `,
      ),
      createEl('strong', '', profile.gpa),
      document.createTextNode(
        ' and two consecutive Honorable Student of Trimester awards (Spring 2026 & Summer 2026). My primary focus is Security Operations (SOC Tier-1), Digital Forensics, and Incident Triage.',
      ),
    );

    const p2 = createEl('p');
    p2.append(
      document.createTextNode(
        'My practical work spans PCAP intrusion analysis (DNS tunneling & HTTP C2 beaconing detection with ',
      ),
      createEl('code', 'inline-code', 'tshark'),
      document.createTextNode(' and '),
      createEl('code', 'inline-code', 'tcpdump'),
      document.createTextNode(
        '), volatile memory BitLocker recovery, Windows EVTX investigation, Linux systemd auto-healing monitors, and 20+ hardened Cisco Packet Tracer topologies.',
      ),
    );

    const p3 = createEl('p');
    p3.append(
      document.createTextNode('I hold '),
      createSafeLink('https://www.credly.com/badges/e4d6dc8c-55d8-4e4a-908f-46d40d48c456', 'inline-link', 'Cisco CyberOps Associate'),
      document.createTextNode(' and two '),
      createSafeLink('https://www.credly.com/badges/2fd515a7-8320-4faa-aa60-c281b2bda95d', 'inline-link', 'CCNA'),
      document.createTextNode(' certifications, alongside 88 solved challenges on '),
      createSafeLink(profile.links.cylab, 'inline-link', 'CyLab Security Academy'),
      document.createTextNode(' and active membership in FIA Club & F-Code Club.'),
    );

    const quickLinks = createEl('p', 'about-actions');
    const cvBtn = createEl('button', 'al-pill al-pill--primary', 'View 1-Page A4 CV');
    cvBtn.type = 'button';
    cvBtn.addEventListener('click', () => this.openCvModal(cvBtn));
    quickLinks.append(
      cvBtn,
      createSafeLink(profile.links.cvPage, 'al-pill', 'Print A4 PDF ↗', { allowRelativeHtml: true }),
      createSafeLink(profile.links.github, 'al-pill', 'GitHub ↗'),
      createSafeLink(`mailto:${profile.email}`, 'al-pill', 'Email', { allowMailto: true }),
    );

    prose.append(p1, p2, p3, quickLinks);

    // Calm right-hand profile box (mirrors al-folio monospace address block)
    const aside = createEl('aside', 'profile-aside');
    aside.setAttribute('aria-label', 'Profile summary');
    const lines = [
      `${profile.handle} · ${profile.studentId}`,
      'SOC Analyst Intern',
      'GPA 8.57 / 10 · 2× Honorable',
      'Cisco CyberOps Associate',
      '2× CCNA (ITN & SRWE)',
      '88 CyLab Solves · 25+ Write-ups',
      '20+ Cisco Security Labs',
      'Ho Chi Minh City, Vietnam',
    ];
    for (const line of lines) {
      aside.appendChild(createEl('span', 'profile-aside__line', line));
    }

    bioGrid.append(prose, aside);
    root.appendChild(bioGrid);

    // "milestones" borderless table (exact al-folio "news" structure)
    const newsBlock = createEl('div', 'al-subblock');
    newsBlock.appendChild(createEl('h2', 'al-heading', 'milestones'));

    const table = createEl('table', 'news-table');
    const tbody = document.createElement('tbody');
    for (const row of MILESTONES) {
      const tr = document.createElement('tr');
      const th = createEl('th', 'news-table__date', row.date);
      th.scope = 'row';
      const td = createEl('td', 'news-table__body');
      td.append(document.createTextNode(`${row.text} `));
      if (row.href && isSafeExternalUrl(row.href)) {
        td.appendChild(createSafeLink(row.href, 'inline-link', row.linkLabel));
      }
      tr.append(th, td);
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    newsBlock.appendChild(table);
    root.appendChild(newsBlock);
  }

  renderProjectsSection() {
    const root = this.roots.projectsRoot;
    if (!root) {
      return;
    }
    root.textContent = '';

    const head = createEl('div', 'sec-bar');
    head.appendChild(createEl('h2', 'al-heading', 'selected projects & labs'));

    const filters = createEl('div', 'text-filters');
    this.caseFilterButtons.clear();
    for (const cat of CASE_CATEGORIES) {
      const btn = createEl('button', 'text-filter-btn', cat.label);
      btn.type = 'button';
      btn.addEventListener('click', () => this.filterCaseStudies(cat.id));
      this.caseFilterButtons.set(cat.id, btn);
      filters.appendChild(btn);
    }
    head.appendChild(filters);
    root.appendChild(head);

    this.caseListEl = createEl('ol', 'bib-list');
    root.appendChild(this.caseListEl);

    // Compact expandable Cisco NWC303 & NWC204 lab tracks table
    const labsBlock = createEl('div', 'al-subblock');
    labsBlock.id = 'nwc-labs-block';
    labsBlock.appendChild(
      createEl('h3', 'al-subheading', 'cisco packet tracer security labs (nwc303 · 20+ topologies)'),
    );

    const labsList = createEl('div', 'labs-accordion');
    for (const track of this.data.nwcLabs) {
      const details = document.createElement('details');
      details.className = 'lab-row';
      const summary = document.createElement('summary');
      summary.className = 'lab-row__summary';
      summary.append(
        createEl('span', 'lab-row__title', track.track),
        createEl('span', 'muted-meta', `${track.count} ▾`),
      );
      const ul = createEl('ul', 'lab-row__items');
      for (const item of track.items) {
        ul.appendChild(createEl('li', '', item));
      }
      details.append(summary, ul);
      labsList.appendChild(details);
    }
    labsBlock.appendChild(labsList);
    root.appendChild(labsBlock);

    this.filterCaseStudies('all');
  }

  filterCaseStudies(categoryId) {
    this.activeCaseCat = categoryId;
    for (const [id, btn] of this.caseFilterButtons.entries()) {
      const active = id === categoryId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
    if (!this.caseListEl) {
      return;
    }
    this.caseListEl.textContent = '';

    const items =
      categoryId === 'all'
        ? this.data.caseStudies
        : this.data.caseStudies.filter((c) => c.category === categoryId);

    for (const cs of items) {
      const li = createEl('li', 'bib-row');
      li.setAttribute('data-reveal', '');

      const leftCol = createEl('div', 'bib-row__badge-col');
      leftCol.append(
        createEl('span', 'abbr-badge', cs.id),
        createEl('span', 'bib-row__date', cs.timeframe),
      );

      const mainCol = createEl('div', 'bib-row__content');
      mainCol.append(
        createEl('div', 'bib-row__title', cs.title),
        createEl('div', 'bib-row__meta', `${cs.role} · ${cs.subtitle}`),
        createEl('div', 'bib-row__desc', `${cs.cvFormula.context} -> ${cs.cvFormula.result}`),
      );

      const links = createEl('div', 'bib-row__links');
      const absBtn = createEl('button', 'al-tag-btn', 'Details');
      absBtn.type = 'button';
      absBtn.addEventListener('click', () => this.openCaseDetailModal(cs, absBtn));
      links.appendChild(absBtn);

      appendCaseArtifactLinks(links, cs, false);
      for (const tag of cs.mitreTags.slice(0, 4)) {
        links.appendChild(createEl('span', 'muted-tag', tag));
      }
      mainCol.appendChild(links);

      li.append(leftCol, mainCol);
      this.caseListEl.appendChild(li);
    }

    this.revealEngine.observeSubtree(this.caseListEl);
  }

  renderWriteupsSection() {
    const root = this.roots.writeupsRoot;
    if (!root) {
      return;
    }
    root.textContent = '';

    const head = createEl('div', 'sec-bar');
    head.appendChild(createEl('h2', 'al-heading', 'ctf & forensics write-ups'));
    this.wuCountEl = createEl('span', 'muted-meta', `${this.data.writeups.length} walkthroughs`);
    head.appendChild(this.wuCountEl);
    root.appendChild(head);

    const toolbar = createEl('div', 'toolbar-minimal');
    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'search-minimal';
    searchInput.placeholder = 'Search write-ups (dislocker, tshark, evtx, mactime, XOR)...';
    searchInput.setAttribute('aria-label', 'Filter CTF write-ups');
    searchInput.addEventListener('input', () => {
      this.wuSearchQuery = searchInput.value.trim().toLowerCase();
      this.renderWriteupCards();
    });

    const filters = createEl('div', 'text-filters');
    this.wuFilterButtons.clear();
    for (const cat of WRITEUP_CATEGORIES) {
      const btn = createEl('button', 'text-filter-btn', cat.label);
      btn.type = 'button';
      btn.addEventListener('click', () => {
        this.activeWuCat = cat.id;
        this.renderWriteupCards();
      });
      this.wuFilterButtons.set(cat.id, btn);
      filters.appendChild(btn);
    }
    toolbar.append(searchInput, filters);
    root.appendChild(toolbar);

    this.wuListEl = createEl('ol', 'bib-list');
    root.appendChild(this.wuListEl);
    this.renderWriteupCards();
  }

  renderWriteupCards() {
    for (const [id, btn] of this.wuFilterButtons.entries()) {
      const active = id === this.activeWuCat;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
    if (!this.wuListEl) {
      return;
    }
    this.wuListEl.textContent = '';

    const filtered = this.data.writeups.filter((wu) => {
      const matchCat = this.activeWuCat === 'all' || wu.category === this.activeWuCat;
      if (!matchCat) {
        return false;
      }
      if (!this.wuSearchQuery) {
        return true;
      }
      const haystack = `${wu.title} ${wu.hook} ${wu.tools.join(' ')} ${wu.takeaway}`.toLowerCase();
      return haystack.includes(this.wuSearchQuery);
    });

    if (this.wuCountEl) {
      this.wuCountEl.textContent = `${filtered.length} of ${this.data.writeups.length}`;
    }

    if (filtered.length === 0) {
      this.wuListEl.appendChild(createEl('li', 'empty-note', 'No write-ups match this search filter.'));
      return;
    }

    for (const wu of filtered) {
      const li = createEl('li', 'bib-row');
      li.setAttribute('data-reveal', '');

      const leftCol = createEl('div', 'bib-row__badge-col');
      leftCol.append(
        createEl('span', 'abbr-badge', wu.id),
        createEl('span', 'bib-row__date', wu.categoryLabel),
      );

      const mainCol = createEl('div', 'bib-row__content');
      mainCol.append(
        createEl('div', 'bib-row__title', wu.title),
        createEl('div', 'bib-row__meta', `${wu.platform} · ${wu.tools.join(', ')}`),
        createEl('div', 'bib-row__desc', wu.hook),
      );

      const links = createEl('div', 'bib-row__links');
      const readBtn = createEl('button', 'al-tag-btn', 'Walkthrough');
      readBtn.type = 'button';
      readBtn.addEventListener('click', () => this.openWriteupModal(wu, readBtn));
      links.append(readBtn, createEl('span', 'muted-tag', `${wu.steps.length} steps`));
      mainCol.appendChild(links);

      li.append(leftCol, mainCol);
      this.wuListEl.appendChild(li);
    }

    this.revealEngine.observeSubtree(this.wuListEl);
  }

  createCertPreviewButton(label, cert) {
    const btn = createEl('button', 'al-tag-btn', label);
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

    root.appendChild(createEl('h2', 'al-heading', 'skills, education & certifications'));

    // Clean borderless technical skills key-value table
    const skillsBlock = createEl('div', 'al-subblock');
    skillsBlock.appendChild(createEl('h3', 'al-subheading', 'technical capabilities'));
    const skillsTable = createEl('table', 'kv-table');
    const skillsBody = document.createElement('tbody');
    for (const row of this.data.cvSkillsRows) {
      const tr = document.createElement('tr');
      const th = createEl('th', 'kv-table__key', row.label);
      th.scope = 'row';
      const td = createEl('td', 'kv-table__val', row.value);
      tr.append(th, td);
      skillsBody.appendChild(tr);
    }
    skillsTable.appendChild(skillsBody);
    skillsBlock.appendChild(skillsTable);
    root.appendChild(skillsBlock);

    // Honors, Cisco & Coursera Clean List Table
    const { profile, credentials } = this.data;
    const credBlock = createEl('div', 'al-subblock');
    credBlock.appendChild(createEl('h3', 'al-subheading', 'academic standing & verified certifications'));
    const credTable = createEl('table', 'kv-table');
    const credBody = document.createElement('tbody');

    const appendCredRow = (dateLabel, titleText, metaText, cert = null, extraLinks = []) => {
      const tr = document.createElement('tr');
      const th = createEl('th', 'kv-table__key', dateLabel);
      th.scope = 'row';
      const td = createEl('td', 'kv-table__val');
      td.append(createEl('strong', '', titleText));
      if (metaText) {
        td.append(document.createTextNode(` — ${metaText} `));
      } else {
        td.append(document.createTextNode(' '));
      }
      if (cert?.imagePath) {
        td.append(this.createCertPreviewButton('Cert', cert), document.createTextNode(' '));
      }
      for (const lnk of extraLinks) {
        td.append(lnk, document.createTextNode(' '));
      }
      tr.append(th, td);
      credBody.appendChild(tr);
    };

    appendCredRow(
      profile.period,
      `${profile.university} — ${profile.degree}`,
      `Current GPA: ${profile.gpa} · ID ${profile.studentId}`,
    );
    for (const c of credentials.cisco || []) {
      const extras = [
        createSafeLink(c.pdfPath, 'al-tag-btn', 'PDF ↗', { allowRelativeAsset: true, openInNewTab: true }),
        createSafeLink(c.verifyUrl, 'al-tag-btn', 'Credly ↗'),
      ];
      appendCredRow(c.date, c.title, c.issuer, c, extras);
    }
    for (const h of credentials.honors) {
      const extras = [
        createSafeLink(h.pdfPath, 'al-tag-btn', 'PDF ↗', { allowRelativeAsset: true, openInNewTab: true }),
      ];
      appendCredRow(h.date, h.title, h.issuer, h, extras);
    }
    for (const c of credentials.coursera) {
      const extras = [
        createSafeLink(c.pdfPath, 'al-tag-btn', 'PDF ↗', { allowRelativeAsset: true, openInNewTab: true }),
        createSafeLink(c.verifyUrl, 'al-tag-btn', 'Verify ↗'),
      ];
      appendCredRow(c.date, c.title, c.issuer, c, extras);
    }
    for (const l of credentials.languageAndOffice) {
      appendCredRow(l.date, l.title, l.issuer);
    }
    for (const act of credentials.activities) {
      const extras = [];
      if (act.url && isSafeExternalUrl(act.url)) {
        extras.push(createSafeLink(act.url, 'al-tag-btn', 'Profile ↗'));
      }
      appendCredRow(act.date, act.title, act.role, act.cert, extras);
    }

    credTable.appendChild(credBody);
    credBlock.appendChild(credTable);
    root.appendChild(credBlock);

    // Compact Clean Certificate Scans Gallery (10 WebP items)
    const galleryBlock = createEl('div', 'al-subblock');
    const galleryHead = createEl('div', 'sec-bar');
    galleryHead.appendChild(createEl('h3', 'al-subheading', 'certificate gallery (10)'));
    const certFilters = createEl('div', 'text-filters');
    this.certFilterButtons.clear();
    for (const cat of CERT_CATEGORIES) {
      const btn = createEl('button', 'text-filter-btn', cat.label);
      btn.type = 'button';
      btn.addEventListener('click', () => this.filterCertificates(cat.id));
      this.certFilterButtons.set(cat.id, btn);
      certFilters.appendChild(btn);
    }
    galleryHead.appendChild(certFilters);

    this.certGridEl = createEl('div', 'cert-grid-minimal');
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
      const card = createEl('figure', 'cert-tile');
      card.setAttribute('data-reveal', '');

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
        img.decoding = 'sync';
        img.width = 1400;
        img.height = 1082;

        thumbBtn.appendChild(img);
        card.appendChild(thumbBtn);
      }

      const cap = createEl('figcaption', 'cert-tile__cap');
      cap.append(
        createEl('span', 'cert-tile__title', cert.title),
        createEl('span', 'cert-tile__meta', `${cert.date} · ${cert.badge}`),
      );

      const links = createEl('div', 'bib-row__links');
      const inspectBtn = createEl('button', 'al-tag-btn', 'Preview');
      inspectBtn.type = 'button';
      inspectBtn.addEventListener('click', () => this.openCertificateModal(cert, inspectBtn));
      links.appendChild(inspectBtn);

      if (cert.pdfPath && isSafeExternalUrl(cert.pdfPath, { allowRelativeAsset: true })) {
        links.appendChild(
          createSafeLink(cert.pdfPath, 'al-tag-btn', 'PDF ↗', {
            allowRelativeAsset: true,
            openInNewTab: true,
          }),
        );
      }
      if (cert.verifyUrl && isSafeExternalUrl(cert.verifyUrl)) {
        links.appendChild(createSafeLink(cert.verifyUrl, 'al-tag-btn', 'Verify ↗'));
      }
      cap.appendChild(links);
      card.appendChild(cap);

      this.certGridEl.appendChild(card);
    }

    this.revealEngine.observeSubtree(this.certGridEl);
  }

  renderContactSection() {
    const root = this.roots.contactRoot;
    if (!root) {
      return;
    }
    root.textContent = '';

    const { profile } = this.data;
    const wrap = createEl('div', 'social-block');
    const row = createEl('div', 'social-links');

    const links = [
      { label: 'Email', href: `mailto:${profile.email}`, allowMailto: true },
      { label: 'GitHub', href: profile.links.github },
      { label: 'CyLab (88)', href: profile.links.cylab },
      { label: 'TryHackMe', href: profile.links.tryhackme },
      { label: 'Telegram', href: profile.links.telegram },
      { label: '1-Page A4 CV', href: profile.links.cvPage, allowRelativeHtml: true },
    ];
    if (isSafeExternalUrl(profile.links.linkedin)) {
      links.splice(2, 0, { label: 'LinkedIn', href: profile.links.linkedin });
    }
    for (const item of links) {
      row.appendChild(
        createSafeLink(item.href, 'social-link', item.label, {
          allowMailto: Boolean(item.allowMailto),
          allowRelativeHtml: Boolean(item.allowRelativeHtml),
        }),
      );
    }

    const note = createEl(
      'p',
      'contact-note',
      `${profile.availability} · ${profile.location} · ${profile.phoneDisplay}`,
    );

    wrap.append(row, note);
    root.appendChild(wrap);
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
    input.placeholder = 'Search projects, write-ups, certificates, or A4 CV...';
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
      createEl('span', 'modal-eyebrow', `${cs.id} · ${cs.categoryLabel} · ${cs.timeframe}`),
      createEl('h2', 'modal-title', cs.title),
    );
    const closeBtn = createEl('button', 'al-tag-btn', '✕ Close');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => this.closeDetailModal());
    head.append(titleGroup, closeBtn);

    const body = createEl('div', 'modal-body');
    body.append(
      createEl('p', 'modal-role', `Role: ${cs.role}`),
      createEl('p', 'modal-copy', cs.summary),
      createEl('h3', 'modal-subheading', 'Context & Tools'),
      createEl('p', 'modal-copy', `${cs.cvFormula.context} (Tools: ${cs.cvFormula.tools})`),
      createEl('h3', 'modal-subheading', 'Key Findings & Results'),
    );

    const hlList = createEl('ul', 'modal-list');
    for (const h of cs.highlights) {
      hlList.appendChild(createEl('li', '', h));
    }
    body.appendChild(hlList);

    if (cs.evidenceSnippets?.length) {
      body.appendChild(createEl('h3', 'modal-subheading', 'Detection / Verification Commands'));
      body.appendChild(createEl('pre', 'code-pre', cs.evidenceSnippets.join('\n')));
    }

    dialog.append(head, body);
    const actionRow = createEl('div', 'bib-row__links');
    if (appendCaseArtifactLinks(actionRow, cs, true) > 0) {
      const foot = createEl('div', 'modal-foot');
      foot.append(createEl('span', 'muted-meta', 'Esc or click outside to close'), actionRow);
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
      createEl('span', 'modal-eyebrow', `${wu.id} · ${wu.categoryLabel} · ${wu.platform}`),
      createEl('h2', 'modal-title', wu.title),
    );
    const closeBtn = createEl('button', 'al-tag-btn', '✕ Close');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => this.closeDetailModal());
    head.append(titleGroup, closeBtn);

    const body = createEl('div', 'modal-body');
    body.append(createEl('p', 'modal-copy', wu.hook));

    const toolBar = createEl('div', 'bib-row__links');
    for (const t of wu.tools) {
      toolBar.appendChild(createEl('span', 'muted-tag', t));
    }
    body.appendChild(toolBar);

    body.appendChild(createEl('h3', 'modal-subheading', 'Methodology & Steps'));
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
      createEl('span', 'modal-eyebrow', `${cert.badge} · ${cert.date}`),
      createEl('h2', 'modal-title', cert.title),
      createEl('p', 'muted-meta', cert.issuer),
    );
    const closeBtn = createEl('button', 'al-tag-btn', '✕ Close');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => this.closeDetailModal());
    head.append(titleGroup, closeBtn);

    const frame = createEl('div', 'cert-modal-frame');
    if (isSafeExternalUrl(cert.imagePath, { allowRelativeAsset: true })) {
      const img = document.createElement('img');
      img.className = 'cert-modal-img';
      img.src = cert.imagePath;
      img.alt = `${cert.title} certificate preview`;
      img.decoding = 'async';
      frame.appendChild(img);
    }

    const foot = createEl('div', 'modal-foot');
    const actionRow = createEl('div', 'bib-row__links');
    if (cert.pdfPath && isSafeExternalUrl(cert.pdfPath, { allowRelativeAsset: true })) {
      actionRow.appendChild(
        createSafeLink(cert.pdfPath, 'al-pill al-pill--primary', 'Open Original PDF ↗', {
          allowRelativeAsset: true,
          openInNewTab: true,
        }),
      );
    } else if (cert.imagePath && isSafeExternalUrl(cert.imagePath, { allowRelativeAsset: true })) {
      actionRow.appendChild(
        createSafeLink(cert.imagePath, 'al-pill al-pill--primary', 'Open Full Image ↗', {
          allowRelativeAsset: true,
          openInNewTab: true,
        }),
      );
    }
    if (cert.verifyUrl && isSafeExternalUrl(cert.verifyUrl)) {
      const label = cert.verifyUrl.includes('credly.com') ? 'Verify on Credly ↗' : 'Verify on Coursera ↗';
      actionRow.appendChild(createSafeLink(cert.verifyUrl, 'al-pill', label));
    }
    foot.append(createEl('span', 'muted-meta', 'Esc or click outside to close'), actionRow);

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
    bar.appendChild(createEl('span', 'modal-eyebrow', '1-PAGE A4 RESUME'));

    const actions = createEl('div', 'cv-modal-actions');
    const printBtn = createEl('button', 'al-pill al-pill--primary', 'Print / Save PDF');
    printBtn.type = 'button';
    printBtn.addEventListener('click', () => {
      if (typeof window !== 'undefined' && typeof window.print === 'function') {
        window.print();
      }
    });

    const fullTabLink = createSafeLink(
      this.data.profile.links.cvPage,
      'al-pill',
      'Standalone A4 Page ↗',
      { allowRelativeHtml: true },
    );

    const closeBtn = createEl('button', 'al-pill', '✕ Close');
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
