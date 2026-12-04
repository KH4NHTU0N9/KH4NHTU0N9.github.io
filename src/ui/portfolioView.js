import { createEl, createSafeLink, isSafeExternalUrl } from '../utils/security.js?v=pf33';
import { PORTFOLIO_DATA, getCertificateGalleryItems } from '../data/portfolioData.js?v=pf33';
import { renderCvSheet } from './cvView.js?v=pf33';
import { ScrollRevealEngine, initHeroRoleCycle } from './motionEngine.js?v=pf33';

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
  { id: 'honor', label: 'FPTU Honors & Club (3)' },
];

const HERO_ROLES = Object.freeze([
  'SOC Analyst Intern',
  'Cisco CyberOps Associate',
  'Digital Forensics & DFIR',
  'PCAP & Log Hunting',
]);

const MARQUEE_TOOLS = Object.freeze([
  'Cisco CyberOps Associate',
  'Wireshark',
  'tshark',
  'tcpdump',
  'The Sleuth Kit',
  'Autopsy',
  'dislocker',
  'Windows EVTX',
  'MITRE ATT&CK',
  'systemd & journalctl',
  'Cisco IOS Security',
  'WPA2-Enterprise / RADIUS',
  'Python',
  'C / C++17 (ASan)',
  'GNU Bash',
  'CyberChef',
  'Docker',
]);

/**
 * Creates a reusable section header block with numbered eyebrow, title, and lead copy.
 */
function createSectionHeader(eyebrow, title, subtitle = null) {
  const head = createEl('div', 'sec-head');
  const left = createEl('div', 'sec-head__copy');
  left.setAttribute('data-reveal', '');
  left.append(
    createEl('span', 'eyebrow', eyebrow),
    createEl('h2', 'sec-title', title),
  );
  if (subtitle) {
    left.appendChild(createEl('p', 'sec-sub', subtitle));
  }
  head.appendChild(left);
  return head;
}

/**
 * One-page Interactive SOC Analyst Portfolio controller.
 */
export class PortfolioView {
  /**
   * @param {{
   *   heroRoot: HTMLElement | null,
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

    this.caseGridEl = null;
    this.caseFilterButtons = new Map();
    this.wuGridEl = null;
    this.wuCountEl = null;
    this.wuFilterButtons = new Map();
    this.certGridEl = null;
    this.certFilterButtons = new Map();

    this.renderHero();
    this.renderProjectsSection();
    this.renderWriteupsSection();
    this.renderCredentialsSection();
    this.renderContactSection();
    this.initCvModalShell();
    this.bindKeyboardShortcuts();

    this.revealEngine.observeSubtree(document);
  }

  /**
   * Builds unified Cmd+K search index across projects, labs, write-ups, and certs.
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
    for (const cert of getCertificateGalleryItems(this.data)) {
      entries.push({
        id: cert.id,
        title: `CERT: ${cert.title}`,
        kind: `${cert.badge} · ${cert.date}`,
        action: () => this.openCertificateModal(cert, document.body),
      });
    }
    entries.push(
      {
        id: 'network-labs',
        title: 'NWC303 Cisco Packet Tracer Security Labs (20+ Topologies)',
        kind: 'LABS',
        action: () => document.getElementById('nwc-labs-block')?.scrollIntoView({ behavior: 'smooth' }),
      },
      {
        id: 'skills-creds',
        title: 'Technical Stack, Honors & Verified Certificates',
        kind: 'CREDENTIALS',
        action: () => document.getElementById('credentials')?.scrollIntoView({ behavior: 'smooth' }),
      },
      {
        id: 'contact',
        title: 'Contact & Internship Availability (HCMC)',
        kind: 'CONTACT',
        action: () => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }),
      },
      {
        id: 'cv-a4',
        title: 'Open 1-Page A4 CV / Printable Resume',
        kind: 'RESUME',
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

  renderHero() {
    const root = this.roots.heroRoot;
    if (!root) {
      return;
    }
    root.textContent = '';

    const { profile } = this.data;
    const container = createEl('div', 'container hero-inner');

    const pill = createEl('div', 'status-pill hero-reveal-item');
    pill.style.setProperty('--reveal-delay', '0ms');
    pill.append(
      createEl('span', 'status-pill__dot', ''),
      createEl('span', '', `${profile.university.toUpperCase()} · GPA ${profile.gpa.split(' ')[0]}/10 · ${profile.availability.toUpperCase()}`),
    );
    container.appendChild(pill);

    const h1 = createEl('h1', 'hero-display');
    const line1 = createEl('span', 'hero-line', 'TRAN KHANH');
    line1.style.setProperty('--reveal-delay', '70ms');
    const line2 = createEl('span', 'hero-line');
    line2.style.setProperty('--reveal-delay', '150ms');
    line2.append(document.createTextNode('TUONG'), createEl('span', 'accent-dot', '.'));
    h1.append(line1, line2);
    container.appendChild(h1);

    const roleRow = createEl('div', 'hero-role-row hero-reveal-item');
    roleRow.style.setProperty('--reveal-delay', '220ms');
    const roleCycle = createEl('span', 'role-cycle', HERO_ROLES[0]);
    roleRow.append(
      createEl('span', 'hero-role-prefix', 'FOCUS //'),
      roleCycle,
    );
    container.appendChild(roleRow);
    initHeroRoleCycle(roleCycle, HERO_ROLES);

    const lead = createEl('p', 'hero-lead hero-reveal-item', profile.careerObjective);
    lead.style.setProperty('--reveal-delay', '280ms');
    container.appendChild(lead);

    const ctaRow = createEl('div', 'hero-cta-row hero-reveal-item');
    ctaRow.style.setProperty('--reveal-delay', '340ms');

    const cvBtn = createEl('button', 'btn btn--accent btn--lg', 'View 1-Page A4 CV');
    cvBtn.type = 'button';
    cvBtn.setAttribute('data-magnetic', '');
    cvBtn.addEventListener('click', () => this.openCvModal(cvBtn));

    const workLink = createEl('a', 'btn btn--ghost btn--lg', 'Explore Projects ↓');
    workLink.href = '#projects';

    const githubLink = createSafeLink(profile.links.github, 'btn btn--outline btn--lg', 'GitHub ↗');
    ctaRow.append(cvBtn, workLink, githubLink);
    container.appendChild(ctaRow);

    const kpiGrid = createEl('div', 'hero-stats hero-reveal-item');
    kpiGrid.style.setProperty('--reveal-delay', '410ms');
    const stats = [
      { target: '88', suffix: '', decimals: '0', label: 'CyLab / picoCTF Solves', sub: '43 Easy · 44 Med · 1 Hard' },
      { target: '25', suffix: '+', decimals: '0', label: 'DFIR & CTF Write-ups', sub: 'PCAP, Disk, RAM & EVTX' },
      { target: '20', suffix: '+', decimals: '0', label: 'Cisco Packet Tracer Labs', sub: 'L2 Hardening · AAA · WLC' },
      { target: '8.57', suffix: '', decimals: '2', label: 'FPTU GPA (Out of 10)', sub: '2× Honorable Student' },
    ];
    for (const s of stats) {
      const box = createEl('div', 'hero-stat-box');
      const val = createEl('strong', 'hero-stat-val', `${s.target}${s.suffix}`);
      val.setAttribute('data-count-target', s.target);
      val.setAttribute('data-count-suffix', s.suffix);
      val.setAttribute('data-count-decimals', s.decimals);
      box.append(val, createEl('span', 'hero-stat-label', s.label), createEl('span', 'hero-stat-sub', s.sub));
      kpiGrid.appendChild(box);
    }
    container.appendChild(kpiGrid);

    root.appendChild(container);
  }

  renderProjectsSection() {
    const root = this.roots.projectsRoot;
    if (!root) {
      return;
    }
    root.textContent = '';

    const container = createEl('div', 'container sec-stack');
    const head = createSectionHeader(
      '01 // SELECTED PROJECTS & HARDENING LABS',
      'Security Investigations & Systems',
      'Every project follows strict Problem → Approach → Measured Outcome storytelling with reproducible lab artifacts.',
    );

    const filters = createEl('div', 'filter-pills');
    filters.setAttribute('data-reveal', '');
    this.caseFilterButtons.clear();
    for (const cat of CASE_CATEGORIES) {
      const btn = createEl('button', 'filter-pill', cat.label);
      btn.type = 'button';
      btn.addEventListener('click', () => this.filterCaseStudies(cat.id));
      this.caseFilterButtons.set(cat.id, btn);
      filters.appendChild(btn);
    }
    head.appendChild(filters);
    container.appendChild(head);

    this.caseGridEl = createEl('div', 'cards-grid cards-grid--2');
    container.appendChild(this.caseGridEl);

    // Compact Cisco NWC303 Network Hardening Subsection inside #projects
    const labsWrap = createEl('div', 'labs-panel');
    labsWrap.id = 'nwc-labs-block';
    labsWrap.setAttribute('data-reveal', '');

    const labsHead = createEl('div', 'labs-panel__head');
    const labsLeft = createEl('div');
    labsLeft.append(
      createEl('span', 'eyebrow', 'FPTU NWC303 & NWC204 · 20+ PACKET TRACER TOPOLOGIES'),
      createEl('h3', 'labs-panel__title', 'Cisco Enterprise & Layer 2–3 Security Labs'),
    );
    labsHead.append(
      labsLeft,
      createEl('span', 'tag tag--accent', 'Hands-On Cisco IOS'),
    );

    const labsGrid = createEl('div', 'cards-grid cards-grid--2 labs-track-grid');
    for (const track of this.data.nwcLabs) {
      const card = createEl('article', 'sub-card');
      const [rawNum, rawTitle] = track.track.split('//').map((s) => s.trim());
      const top = createEl('div', 'card-top');
      top.append(
        createEl('span', 'tag', rawTitle ? `TRACK ${rawNum}` : 'LAB TRACK'),
        createEl('span', 'muted-meta', track.count),
      );
      card.append(top, createEl('h4', 'sub-card__title', rawTitle || track.track));

      const ul = createEl('ul', 'bullet-list');
      for (const bullet of track.items) {
        ul.appendChild(createEl('li', 'bullet-list__item', bullet));
      }
      card.appendChild(ul);
      labsGrid.appendChild(card);
    }

    labsWrap.append(labsHead, labsGrid);
    container.appendChild(labsWrap);
    root.appendChild(container);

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

    items.forEach((cs, idx) => {
      const card = createEl('article', 'proj-card');
      card.setAttribute('data-reveal', '');
      card.setAttribute('data-tilt', '');
      card.style.setProperty('--reveal-delay', `${Math.min(idx, 3) * 55}ms`);

      const top = createEl('div', 'card-top');
      top.append(
        createEl('span', 'tag', `${cs.id} · ${cs.categoryLabel}`),
        createEl('span', 'muted-meta', cs.timeframe),
      );

      card.append(
        top,
        createEl('h3', 'proj-card__title', cs.title),
        createEl('p', 'proj-card__role', `${cs.role} · ${cs.subtitle}`),
      );

      const story = createEl('dl', 'story-dl');
      const storyRows = [
        { k: 'Problem', v: cs.summary },
        { k: 'Approach', v: cs.cvFormula.tools },
        { k: 'Outcome', v: cs.cvFormula.result, highlight: true },
      ];
      for (const row of storyRows) {
        const pair = createEl('div', row.highlight ? 'story-row story-row--outcome' : 'story-row');
        pair.append(createEl('dt', 'story-row__k', row.k), createEl('dd', 'story-row__v', row.v));
        story.appendChild(pair);
      }
      card.appendChild(story);

      const tags = createEl('div', 'tag-row');
      for (const tag of cs.mitreTags.slice(0, 5)) {
        tags.appendChild(createEl('span', 'tech-chip', tag));
      }
      card.appendChild(tags);

      const foot = createEl('div', 'card-foot');
      const inspectBtn = createEl('button', 'btn btn--accent btn--sm', 'Inspect Case →');
      inspectBtn.type = 'button';
      inspectBtn.addEventListener('click', () => this.openCaseDetailModal(cs, inspectBtn));
      foot.appendChild(inspectBtn);

      if (cs.repoUrl && isSafeExternalUrl(cs.repoUrl)) {
        foot.appendChild(createSafeLink(cs.repoUrl, 'inline-link', 'GitHub Repo ↗'));
      } else {
        foot.appendChild(createEl('span', 'muted-meta', 'FPTU Lab Report'));
      }
      card.appendChild(foot);
      this.caseGridEl.appendChild(card);
    });

    this.revealEngine.observeSubtree(this.caseGridEl);
  }

  renderWriteupsSection() {
    const root = this.roots.writeupsRoot;
    if (!root) {
      return;
    }
    root.textContent = '';

    const container = createEl('div', 'container sec-stack');
    const head = createSectionHeader(
      '02 // SHOW, DON’T JUST TELL · CTF & DFIR ARCHIVE',
      'Forensics, PCAP & Incident Walkthroughs',
      'Selected methodology reports from 88 solved CyLab Academy (picoCTF) challenges with real CLI commands and SOC takeaways.',
    );
    this.wuCountEl = createEl('span', 'tag tag--accent', `${this.data.writeups.length} WALKTHROUGHS`);
    head.appendChild(this.wuCountEl);
    container.appendChild(head);

    const toolbar = createEl('div', 'toolbar-row');
    toolbar.setAttribute('data-reveal', '');
    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'search-field';
    searchInput.placeholder = 'Filter by tool or technique (dislocker, tshark, evtx, mactime, XOR)...';
    searchInput.setAttribute('aria-label', 'Filter CTF write-ups');
    searchInput.addEventListener('input', () => {
      this.wuSearchQuery = searchInput.value.trim().toLowerCase();
      this.renderWriteupCards();
    });

    const pills = createEl('div', 'filter-pills');
    this.wuFilterButtons.clear();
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
    container.appendChild(toolbar);

    this.wuGridEl = createEl('div', 'cards-grid cards-grid--3');
    container.appendChild(this.wuGridEl);
    root.appendChild(container);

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
      this.wuCountEl.textContent = `${filtered.length} OF ${this.data.writeups.length}`;
    }

    if (filtered.length === 0) {
      this.wuGridEl.appendChild(createEl('div', 'empty-box', 'No CTF write-ups match this search filter.'));
      return;
    }

    filtered.forEach((wu, idx) => {
      const card = createEl('article', 'wu-card');
      card.setAttribute('data-reveal', '');
      card.style.setProperty('--reveal-delay', `${Math.min(idx, 5) * 40}ms`);

      const top = createEl('div', 'card-top');
      top.append(createEl('span', 'tag', `${wu.id} · ${wu.categoryLabel}`), createEl('span', 'muted-meta', wu.platform));

      card.append(
        top,
        createEl('h3', 'wu-card__title', wu.title),
        createEl('p', 'wu-card__hook', wu.hook),
      );

      const tools = createEl('div', 'tag-row');
      for (const tool of wu.tools) {
        tools.appendChild(createEl('span', 'tech-chip', tool));
      }
      card.appendChild(tools);

      const foot = createEl('div', 'card-foot');
      const readBtn = createEl('button', 'btn btn--accent btn--sm', 'Read Walkthrough →');
      readBtn.type = 'button';
      readBtn.addEventListener('click', () => this.openWriteupModal(wu, readBtn));
      foot.append(readBtn, createEl('span', 'muted-meta', `${wu.steps.length} Steps`));
      card.appendChild(foot);

      this.wuGridEl.appendChild(card);
    });

    this.revealEngine.observeSubtree(this.wuGridEl);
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

    const container = createEl('div', 'container sec-stack');
    const head = createSectionHeader(
      '03 // SKILLS, HONORS & VERIFIED CERTIFICATES',
      'Capabilities & Credentials',
      'Core SOC toolbelt, academic standing at FPT University HCMC (GPA 8.57/10), and official certificate proofs.',
    );
    container.appendChild(head);

    // Smooth Horizontal Tool Marquee
    const marquee = createEl('div', 'marquee-band');
    marquee.setAttribute('aria-label', 'Technical toolstack summary');
    const track = createEl('div', 'marquee-track');
    for (let pass = 0; pass < 2; pass += 1) {
      const group = createEl('div', 'marquee-group');
      if (pass === 1) {
        group.setAttribute('aria-hidden', 'true');
      }
      for (const tool of MARQUEE_TOOLS) {
        group.appendChild(createEl('span', 'marquee-pill', tool));
      }
      track.appendChild(group);
    }
    marquee.appendChild(track);
    container.appendChild(marquee);

    // 4-Pillar Technical Stack
    const skillsGrid = createEl('div', 'cards-grid cards-grid--2');
    for (const grp of this.data.skillGroups) {
      const card = createEl('article', 'sub-card');
      card.setAttribute('data-reveal', '');
      card.append(
        createEl('span', 'tag', grp.badge),
        createEl('h3', 'sub-card__title', grp.title),
      );
      const list = createEl('ul', 'skill-list');
      for (const item of grp.items) {
        const li = createEl('li', 'skill-list__item');
        li.append(createEl('strong', 'skill-list__name', item.name), createEl('span', 'skill-list__role', item.role));
        list.appendChild(li);
      }
      card.appendChild(list);
      skillsGrid.appendChild(card);
    }
    container.appendChild(skillsGrid);

    // Academic Standing, Cisco NetAcad & Activity Summary (2x2 Grid)
    const { profile, credentials } = this.data;
    const summaryGrid = createEl('div', 'cards-grid cards-grid--2');

    const edu = createEl('article', 'sub-card');
    edu.setAttribute('data-reveal', '');
    edu.append(
      createEl('span', 'tag', 'EDUCATION & HONORS'),
      createEl('h3', 'sub-card__title', profile.university),
      createEl('p', 'muted-meta', `${profile.degree} · ${profile.period} · ${profile.studentId}`),
      createEl('div', 'gpa-pill', `Current GPA: ${profile.gpa}`),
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

    const ciscoCard = createEl('article', 'sub-card');
    ciscoCard.setAttribute('data-reveal', '');
    ciscoCard.append(
      createEl('span', 'tag tag--accent', 'CISCO NETACAD · CREDLY (3)'),
      createEl('h3', 'sub-card__title', 'CyberOps Associate & CCNA Track'),
    );
    const ciscoList = createEl('ul', 'cred-list');
    for (const c of credentials.cisco || []) {
      const li = createEl('li', 'cred-item');
      const row = createEl('div', 'cred-item__row');
      const actions = createEl('span', 'cred-row-actions');
      actions.append(this.createCertPreviewButton('Cert', c), createSafeLink(c.verifyUrl, 'inline-link', 'Credly ↗'));
      row.append(createEl('strong', '', c.title), actions);
      li.append(row, createEl('span', 'cred-item__meta', `${c.issuer} · ${c.date}`));
      ciscoList.appendChild(li);
    }
    ciscoCard.appendChild(ciscoList);

    const certs = createEl('article', 'sub-card');
    certs.setAttribute('data-reveal', '');
    certs.append(createEl('span', 'tag', 'VERIFIED COURSERA (4)'), createEl('h3', 'sub-card__title', 'Algorithms, Security & Python'));
    const cList = createEl('ul', 'cred-list');
    for (const c of credentials.coursera) {
      const li = createEl('li', 'cred-item');
      const row = createEl('div', 'cred-item__row');
      const actions = createEl('span', 'cred-row-actions');
      actions.append(this.createCertPreviewButton('Cert', c), createSafeLink(c.verifyUrl, 'inline-link', 'Verify ↗'));
      row.append(createEl('strong', '', c.title), actions);
      li.append(row, createEl('span', 'cred-item__meta', `${c.issuer} · ${c.date}`));
      cList.appendChild(li);
    }
    certs.appendChild(cList);

    const acts = createEl('article', 'sub-card');
    acts.setAttribute('data-reveal', '');
    acts.append(createEl('span', 'tag', 'CLUBS, CTF & RESEARCH'), createEl('h3', 'sub-card__title', 'Community & Research Activity'));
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

    summaryGrid.append(edu, ciscoCard, certs, acts);
    container.appendChild(summaryGrid);

    // Visual Certificate Gallery (WebP + Lightbox + Original PDFs)
    const galleryBlock = createEl('div', 'cert-gallery-block');
    const galleryHead = createEl('div', 'sec-head cert-gallery-head');
    const galleryCopy = createEl('div');
    galleryCopy.setAttribute('data-reveal', '');
    galleryCopy.append(
      createEl('span', 'eyebrow', 'ATTACHED CERTIFICATE ARCHIVE · CLICK TO INSPECT'),
      createEl('h3', 'cert-gallery-title', 'Verified Certificate Gallery (10)'),
    );
    const certFilters = createEl('div', 'filter-pills');
    this.certFilterButtons.clear();
    for (const cat of CERT_CATEGORIES) {
      const btn = createEl('button', 'filter-pill', cat.label);
      btn.type = 'button';
      btn.addEventListener('click', () => this.filterCertificates(cat.id));
      this.certFilterButtons.set(cat.id, btn);
      certFilters.appendChild(btn);
    }
    galleryHead.append(galleryCopy, certFilters);

    this.certGridEl = createEl('div', 'cards-grid cards-grid--3 cert-gallery-grid');
    galleryBlock.append(galleryHead, this.certGridEl);
    container.appendChild(galleryBlock);
    root.appendChild(container);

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

    items.forEach((cert, idx) => {
      const card = createEl('article', 'cert-card');
      card.setAttribute('data-reveal', '');
      card.setAttribute('data-tilt', '');
      card.style.setProperty('--reveal-delay', `${Math.min(idx, 5) * 40}ms`);

      const top = createEl('div', 'card-top');
      top.append(createEl('span', 'tag', cert.badge), createEl('span', 'muted-meta', cert.date));
      card.appendChild(top);

      if (isSafeExternalUrl(cert.imagePath, { allowRelativeAsset: true })) {
        const thumbBtn = createEl('button', 'cert-thumb-btn');
        thumbBtn.type = 'button';
        thumbBtn.setAttribute('aria-label', `Inspect ${cert.title}`);
        thumbBtn.addEventListener('click', () => this.openCertificateModal(cert, thumbBtn));

        const img = document.createElement('img');
        img.className = 'cert-thumb-img';
        img.src = cert.imagePath;
        img.alt = `${cert.title} certificate preview`;
        img.loading = 'lazy';
        img.decoding = 'sync';
        img.width = 1400;
        img.height = 1082;

        thumbBtn.append(img, createEl('span', 'cert-zoom-badge', 'Inspect ↗'));
        card.appendChild(thumbBtn);
      }

      card.append(
        createEl('h4', 'cert-card__title', cert.title),
        createEl('p', 'muted-meta', cert.issuer),
      );

      const foot = createEl('div', 'card-foot');
      const inspectBtn = createEl('button', 'btn btn--accent btn--sm', 'Full Preview');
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
        foot.appendChild(createEl('span', 'muted-meta', 'WebP Scan'));
      }
      card.appendChild(foot);
      this.certGridEl.appendChild(card);
    });

    this.revealEngine.observeSubtree(this.certGridEl);
  }

  renderContactSection() {
    const root = this.roots.contactRoot;
    if (!root) {
      return;
    }
    root.textContent = '';

    const { profile } = this.data;
    const container = createEl('div', 'container');
    const card = createEl('div', 'contact-card');
    card.setAttribute('data-reveal', '');

    const copy = createEl('div', 'contact-card__copy');
    copy.append(
      createEl('span', 'eyebrow', `04 // NEXT STEP · ${profile.availability.toUpperCase()}`),
      createEl('h2', 'contact-title', 'Ready for Tier-1 SOC alerts, PCAP triage & DFIR.'),
      createEl('p', 'contact-sub', `${profile.location} · ${profile.university} · Reach out for internship opportunities or print the verified 1-page A4 resume directly.`),
    );

    const primaryCtas = createEl('div', 'contact-cta-row');
    const cvBtn = createEl('button', 'btn btn--accent btn--lg', 'View 1-Page A4 CV');
    cvBtn.type = 'button';
    cvBtn.setAttribute('data-magnetic', '');
    cvBtn.addEventListener('click', () => this.openCvModal(cvBtn));

    const printLink = createSafeLink(profile.links.cvPage, 'btn btn--outline btn--lg', 'Print / Save A4 PDF ↗', {
      allowRelativeHtml: true,
    });
    const mailLink = createSafeLink(`mailto:${profile.email}`, 'btn btn--ghost btn--lg', profile.email, {
      allowMailto: true,
    });
    primaryCtas.append(cvBtn, printLink, mailLink);

    const profilesRow = createEl('div', 'contact-profiles');
    const profileItems = [
      { label: 'GitHub', href: profile.links.github },
      { label: 'CyLab Academy (88)', href: profile.links.cylab },
      { label: 'TryHackMe', href: profile.links.tryhackme },
      { label: 'Telegram', href: profile.links.telegram },
      { label: profile.phoneDisplay, href: profile.phoneHref, allowTel: true },
    ];
    if (isSafeExternalUrl(profile.links.linkedin)) {
      profileItems.unshift({ label: 'LinkedIn', href: profile.links.linkedin });
    }
    for (const item of profileItems) {
      profilesRow.appendChild(
        createSafeLink(item.href, 'profile-chip', `${item.label} ↗`, {
          allowTel: Boolean(item.allowTel),
        }),
      );
    }

    copy.append(primaryCtas, profilesRow);
    card.appendChild(copy);
    container.appendChild(card);
    root.appendChild(container);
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
    input.placeholder = 'Search Projects, CTF Write-ups, Certificates, or 1-Page CV...';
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
      createEl('span', 'eyebrow', `${cs.id} · ${cs.categoryLabel} · ${cs.timeframe}`),
      createEl('h2', 'modal-title', cs.title),
    );
    const closeBtn = createEl('button', 'btn btn--outline btn--sm', '✕ Close');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => this.closeDetailModal());
    head.append(titleGroup, closeBtn);

    const body = createEl('div', 'modal-body');
    body.append(
      createEl('p', 'inline-link', `Role: ${cs.role}`),
      createEl('p', 'modal-copy', cs.summary),
      createEl('h3', 'modal-subheading', 'Problem Context & Stack'),
      createEl('p', 'modal-copy', `${cs.cvFormula.context} (Tools: ${cs.cvFormula.tools})`),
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
      const foot = createEl('div', 'card-foot');
      foot.appendChild(createSafeLink(cs.repoUrl, 'btn btn--accent btn--sm', 'Open GitHub Repository ↗'));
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
      createEl('span', 'eyebrow', `${wu.id} · ${wu.categoryLabel} · ${wu.platform}`),
      createEl('h2', 'modal-title', wu.title),
    );
    const closeBtn = createEl('button', 'btn btn--outline btn--sm', '✕ Close');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => this.closeDetailModal());
    head.append(titleGroup, closeBtn);

    const body = createEl('div', 'modal-body');
    body.appendChild(createEl('p', 'modal-copy', wu.hook));

    const toolBar = createEl('div', 'tag-row');
    for (const t of wu.tools) {
      toolBar.appendChild(createEl('span', 'tech-chip', t));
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
      createEl('span', 'eyebrow', `${cert.badge} · ${cert.date}`),
      createEl('h2', 'modal-title', cert.title),
      createEl('p', 'muted-meta', cert.issuer),
    );
    const closeBtn = createEl('button', 'btn btn--outline btn--sm', '✕ Close');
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

    const foot = createEl('div', 'card-foot cert-modal-foot');
    const actionRow = createEl('div', 'cert-foot-links');
    if (cert.pdfPath && isSafeExternalUrl(cert.pdfPath, { allowRelativeAsset: true })) {
      actionRow.appendChild(
        createSafeLink(cert.pdfPath, 'btn btn--accent btn--sm', 'Open Original PDF ↗', {
          allowRelativeAsset: true,
          openInNewTab: true,
        }),
      );
    } else if (cert.imagePath && isSafeExternalUrl(cert.imagePath, { allowRelativeAsset: true })) {
      actionRow.appendChild(
        createSafeLink(cert.imagePath, 'btn btn--accent btn--sm', 'Open Full Image ↗', {
          allowRelativeAsset: true,
          openInNewTab: true,
        }),
      );
    }
    if (cert.verifyUrl && isSafeExternalUrl(cert.verifyUrl)) {
      const verifyLabel = cert.verifyUrl.includes('credly.com') ? 'Verify on Credly ↗' : 'Verify on Coursera ↗';
      actionRow.appendChild(createSafeLink(cert.verifyUrl, 'btn btn--outline btn--sm', verifyLabel));
    }
    foot.append(createEl('span', 'muted-meta', 'Press Esc or click outside to close'), actionRow);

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
    bar.appendChild(createEl('span', 'eyebrow', '1-PAGE A4 RESUME // ATS-FRIENDLY PRINT PREVIEW'));

    const actions = createEl('div', 'cv-modal-actions');
    const printBtn = createEl('button', 'btn btn--accent btn--sm', 'Print / Save PDF');
    printBtn.type = 'button';
    printBtn.addEventListener('click', () => {
      if (typeof window !== 'undefined' && typeof window.print === 'function') {
        window.print();
      }
    });

    const fullTabLink = createSafeLink(
      this.data.profile.links.cvPage,
      'btn btn--outline btn--sm',
      'Standalone A4 Page ↗',
      { allowRelativeHtml: true },
    );

    const closeBtn = createEl('button', 'btn btn--outline btn--sm', '✕ Close');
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
