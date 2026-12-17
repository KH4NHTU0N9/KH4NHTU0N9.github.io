import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

test('HTML entrypoints reference existing local assets and contain no inline event handlers', () => {
  for (const htmlFile of ['index.html', 'cv.html']) {
    const html = fs.readFileSync(path.join(ROOT, htmlFile), 'utf8');
    assert.equal(/\son[a-z]+\s*=/i.test(html), false, `${htmlFile} must not use inline event attributes`);

    const refs = [...html.matchAll(/(?:href|src)="\.\/([^"?#]+)/g)].map((m) => m[1]);
    assert.ok(refs.length >= 2, `${htmlFile} should reference local assets`);
    for (const relPath of refs) {
      assert.equal(fs.existsSync(path.join(ROOT, relPath)), true, `Missing asset referenced in ${htmlFile}: ${relPath}`);
    }
  }
});

test('no innerHTML assignment exists in src modules', () => {
  const srcFiles = [
    'src/main.js',
    'src/utils/security.js',
    'src/data/portfolioData.js',
    'src/ui/cvView.js',
    'src/ui/motionEngine.js',
    'src/ui/portfolioView.js',
  ];
  for (const rel of srcFiles) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.equal(/\.innerHTML\s*=/.test(content), false, `${rel} must avoid innerHTML writes`);
  }
});

test('template markdown files exist and are non-empty', () => {
  for (const tpl of [
    'templates/ctf-writeup-template.md',
    'templates/homelab-case-study-template.md',
    'templates/repo-readme-template.md',
  ]) {
    const full = path.join(ROOT, tpl);
    assert.equal(fs.existsSync(full), true, `Missing template: ${tpl}`);
    assert.ok(fs.readFileSync(full, 'utf8').length > 200, `Template too short: ${tpl}`);
  }
});

test('PortfolioView renders all one-page sections and modals without runtime errors', async () => {
  function createStubNode(tag = 'div') {
    const node = {
      tagName: String(tag).toUpperCase(),
      className: '',
      children: [],
      attributes: {},
      style: { setProperty() {}, removeProperty() {} },
      classList: {
        _set: new Set(),
        add(c) { this._set.add(c); },
        remove(c) { this._set.delete(c); },
        toggle(c, force) {
          const next = force === undefined ? !this._set.has(c) : Boolean(force);
          if (next) this._set.add(c); else this._set.delete(c);
          return next;
        },
        contains(c) { return this._set.has(c); },
      },
      hidden: false,
      _text: '',
      get textContent() { return this._text; },
      set textContent(v) {
        this._text = String(v ?? '');
        if (this._text === '') this.children = [];
      },
      get childElementCount() { return this.children.length; },
      append(...nodes) { this.children.push(...nodes); },
      appendChild(n) { this.children.push(n); return n; },
      setAttribute(k, v) { this.attributes[k] = String(v); },
      getAttribute(k) { return this.attributes[k] ?? null; },
      addEventListener() {},
      querySelectorAll() { return []; },
      focus() {},
    };
    return node;
  }

  const prevDocument = globalThis.document;
  const prevWindow = globalThis.window;
  globalThis.window = {
    matchMedia: () => ({ matches: false }),
    setInterval: () => 0,
    clearInterval() {},
    setTimeout: () => 0,
  };
  globalThis.document = {
    body: createStubNode('body'),
    hidden: false,
    createElement: (tag) => createStubNode(tag),
    createTextNode: (txt) => ({ textContent: String(txt) }),
    addEventListener() {},
    querySelectorAll: () => [],
  };

  try {
    const { PortfolioView } = await import('../src/ui/portfolioView.js?v=pf39');
    const roots = {
      aboutRoot: createStubNode('section'),
      projectsRoot: createStubNode('section'),
      writeupsRoot: createStubNode('section'),
      credsRoot: createStubNode('section'),
      contactRoot: createStubNode('section'),
      cmdModalRoot: createStubNode('div'),
      detailModalRoot: createStubNode('div'),
      cvModalRoot: createStubNode('div'),
    };
    const view = new PortfolioView(roots);
    assert.equal(view.caseListEl.children.length, 6);
    assert.equal(view.wuListEl.children.length, 12);
    assert.equal(view.certGridEl.children.length, 9);
    assert.ok(roots.aboutRoot.children.length > 0);
    assert.ok(roots.projectsRoot.children.length > 0);
    assert.ok(roots.contactRoot.children.length > 0);
    assert.ok(view.buildSearchIndex().length >= 28);

    view.filterCaseStudies('soc');
    assert.equal(view.caseListEl.children.length, 1);

    view.filterCertificates('cisco');
    assert.equal(view.certGridEl.children.length, 3);

    view.filterCertificates('coursera');
    assert.equal(view.certGridEl.children.length, 4);

    view.filterCertificates('honor');
    assert.equal(view.certGridEl.children.length, 2);

    view.openCertificateModal(view.data.credentials.cisco[0], roots.credsRoot);
    assert.equal(roots.detailModalRoot.hidden, false);

    view.openCaseDetailModal(view.data.caseStudies[0], roots.projectsRoot);
    assert.equal(roots.detailModalRoot.hidden, false);

    view.openCaseDetailModal(view.data.caseStudies[3], roots.projectsRoot);
    assert.equal(roots.detailModalRoot.hidden, false);

    view.openCaseDetailModal(view.data.caseStudies[4], roots.projectsRoot);
    assert.equal(roots.detailModalRoot.hidden, false);
  } finally {
    globalThis.document = prevDocument;
    globalThis.window = prevWindow;
  }
});
