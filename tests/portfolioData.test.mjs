import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { isSafeExternalUrl } from '../src/utils/security.js';
import { PORTFOLIO_DATA, getCertificateGalleryItems } from '../src/data/portfolioData.js';
import { buildCvHeaderLinks } from '../src/ui/cvView.js';

const ROOT = path.resolve(import.meta.dirname, '..');

test('isSafeExternalUrl enforces strict protocol allowlist', () => {
  assert.equal(isSafeExternalUrl('https://github.com/KH4NHTU0N9'), true);
  assert.equal(isSafeExternalUrl('http://github.com/KH4NHTU0N9'), false);
  assert.equal(isSafeExternalUrl('javascript:alert(1)'), false);
  assert.equal(isSafeExternalUrl('data:text/html,xss'), false);
  assert.equal(isSafeExternalUrl('mailto:khanhtuong2302@gmail.com', { allowMailto: true }), true);
  assert.equal(isSafeExternalUrl('tel:+84901776487', { allowTel: true }), true);
  assert.equal(isSafeExternalUrl('./cv.html', { allowRelativeHtml: true }), true);
  assert.equal(isSafeExternalUrl('../etc/passwd', { allowRelativeHtml: true }), false);
  assert.equal(isSafeExternalUrl('./assets/certs/fptu-honorable-summer-2026.webp', { allowRelativeAsset: true }), true);
  assert.equal(isSafeExternalUrl('./assets/reports/iao202-final-report-group07.pdf', { allowRelativeAsset: true }), true);
  assert.equal(isSafeExternalUrl('./assets/certs/../secret.pdf', { allowRelativeAsset: true }), false);
  assert.equal(isSafeExternalUrl('./assets/reports/../secret.pdf', { allowRelativeAsset: true }), false);
});

test('all embedded URLs, case studies, write-ups, and Coursera certs pass validation', () => {
  const { links } = PORTFOLIO_DATA.profile;
  assert.equal(isSafeExternalUrl(links.portfolio), true);
  assert.equal(isSafeExternalUrl(links.cvPage, { allowRelativeHtml: true }), true);
  assert.equal(isSafeExternalUrl(links.github), true);
  assert.equal(isSafeExternalUrl(links.cylab), true);
  assert.equal(isSafeExternalUrl(links.tryhackme), true);
  assert.equal(isSafeExternalUrl(links.telegram), true);

  for (const cert of PORTFOLIO_DATA.credentials.cisco) {
    assert.equal(isSafeExternalUrl(cert.verifyUrl), true, cert.title);
  }
  for (const cert of PORTFOLIO_DATA.credentials.coursera) {
    assert.equal(isSafeExternalUrl(cert.verifyUrl), true, cert.title);
  }

  const gallery = getCertificateGalleryItems(PORTFOLIO_DATA);
  assert.equal(gallery.length, 9);
  assert.equal(gallery.some((c) => /fia/i.test(c.id) || /fia/i.test(c.title)), false);
  assert.equal(PORTFOLIO_DATA.credentials.activities.some((a) => /fia/i.test(a.title)), false);
  for (const cert of gallery) {
    assert.equal(isSafeExternalUrl(cert.imagePath, { allowRelativeAsset: true }), true, cert.id);
    assert.equal(fs.existsSync(path.join(ROOT, cert.imagePath)), true, `Missing cert image: ${cert.imagePath}`);
    if (cert.pdfPath) {
      assert.equal(isSafeExternalUrl(cert.pdfPath, { allowRelativeAsset: true }), true, cert.id);
      assert.equal(fs.existsSync(path.join(ROOT, cert.pdfPath)), true, `Missing cert PDF: ${cert.pdfPath}`);
    }
  }

  const courseCodeRe = /\b(IAO202|OSG203|NWC204|NWC303|IOT102|NWC202)\b/i;
  for (const cs of PORTFOLIO_DATA.caseStudies) {
    assert.equal(courseCodeRe.test(cs.title), false, `${cs.id}.title should omit course code`);
    if (cs.cvTitle) {
      assert.equal(courseCodeRe.test(cs.cvTitle), false, `${cs.id}.cvTitle should omit course code`);
    }
    assert.equal(courseCodeRe.test(cs.subtitle), false, `${cs.id}.subtitle should omit course code`);
    assert.equal(courseCodeRe.test(cs.role), false, `${cs.id}.role should omit course code`);
    assert.ok(cs.cvFormula.context.length > 30, cs.id);
    assert.ok(cs.cvFormula.tools.length > 10, cs.id);
    assert.ok(cs.cvFormula.result.length > 30, cs.id);
    if (cs.repoUrl !== null) {
      assert.equal(isSafeExternalUrl(cs.repoUrl), true, cs.id);
    }
    for (const [field, val] of [
      ['reportUrl', cs.reportUrl],
      ['demoUrl', cs.demoUrl],
      ['slidesUrl', cs.slidesUrl],
      ...(Array.isArray(cs.extraLinks)
        ? cs.extraLinks.map((lnk, idx) => [`extraLinks[${idx}].href`, lnk.href])
        : []),
    ]) {
      if (val !== null) {
        assert.equal(isSafeExternalUrl(val, { allowRelativeAsset: true }), true, `${cs.id}.${field}`);
        if (val.startsWith('./')) {
          assert.equal(fs.existsSync(path.join(ROOT, val)), true, `Missing local artifact for ${cs.id}.${field}: ${val}`);
        }
      }
    }
  }

  const cvFeaturedCount = PORTFOLIO_DATA.caseStudies.filter((c) => c.featuredOnCv).length;
  assert.equal(cvFeaturedCount, 4);

  assert.ok(PORTFOLIO_DATA.writeups.length >= 10);
  for (const wu of PORTFOLIO_DATA.writeups) {
    assert.ok(wu.tools.length >= 2, wu.id);
    assert.ok(wu.steps.length >= 3, wu.id);
    assert.ok(wu.takeaway.length > 20, wu.id);
  }

  assert.equal(PORTFOLIO_DATA.nwcLabs.length, 4);
  for (const track of PORTFOLIO_DATA.nwcLabs) {
    assert.equal(typeof track.track, 'string');
    assert.equal(typeof track.count, 'string');
    assert.ok(Array.isArray(track.items) && track.items.length >= 4, track.track);
  }

  assert.equal(PORTFOLIO_DATA.skillGroups.length, 4);
  for (const grp of PORTFOLIO_DATA.skillGroups) {
    assert.equal(typeof grp.badge, 'string');
    assert.equal(typeof grp.title, 'string');
    assert.ok(Array.isArray(grp.items) && grp.items.length >= 4, grp.id);
  }
});

test('buildCvHeaderLinks omits empty LinkedIn and includes it when set to a valid https URL', () => {
  const defaultLinks = buildCvHeaderLinks(PORTFOLIO_DATA);
  assert.equal(
    defaultLinks.some((l) => l.label === 'LinkedIn'),
    false,
  );

  const withLinkedIn = {
    ...PORTFOLIO_DATA,
    profile: {
      ...PORTFOLIO_DATA.profile,
      links: {
        ...PORTFOLIO_DATA.profile.links,
        linkedin: 'https://www.linkedin.com/in/tran-khanh-tuong/',
      },
    },
  };
  const populatedLinks = buildCvHeaderLinks(withLinkedIn);
  assert.equal(
    populatedLinks.some((l) => l.label === 'LinkedIn'),
    true,
  );
});
