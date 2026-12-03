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
    'src/utils/socTools.js',
    'src/data/portfolioData.js',
    'src/ui/cvView.js',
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
