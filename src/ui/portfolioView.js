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
}
