import test from 'node:test';
import assert from 'node:assert/strict';
import { isSafeExternalUrl } from '../src/utils/security.js';
import { PORTFOLIO_DATA } from '../src/data/portfolioData.js';
import { buildCvHeaderLinks } from '../src/ui/cvView.js';

test('isSafeExternalUrl enforces strict protocol allowlist', () => {
  assert.equal(isSafeExternalUrl('https://github.com/KH4NHTU0N9'), true);
  assert.equal(isSafeExternalUrl('http://github.com/KH4NHTU0N9'), false);
  assert.equal(isSafeExternalUrl('javascript:alert(1)'), false);
  assert.equal(isSafeExternalUrl('data:text/html,xss'), false);
  assert.equal(isSafeExternalUrl('mailto:khanhtuong2302@gmail.com', { allowMailto: true }), true);
  assert.equal(isSafeExternalUrl('tel:+84901776487', { allowTel: true }), true);
  assert.equal(isSafeExternalUrl('./cv.html', { allowRelativeHtml: true }), true);
  assert.equal(isSafeExternalUrl('../etc/passwd', { allowRelativeHtml: true }), false);
});

test('all embedded URLs, case studies, write-ups, and Coursera certs pass validation', () => {
  const { links } = PORTFOLIO_DATA.profile;
  assert.equal(isSafeExternalUrl(links.portfolio), true);
  assert.equal(isSafeExternalUrl(links.cvPage, { allowRelativeHtml: true }), true);
  assert.equal(isSafeExternalUrl(links.github), true);
  assert.equal(isSafeExternalUrl(links.cylab), true);
  assert.equal(isSafeExternalUrl(links.tryhackme), true);
  assert.equal(isSafeExternalUrl(links.telegram), true);

  for (const cert of PORTFOLIO_DATA.credentials.coursera) {
    assert.equal(isSafeExternalUrl(cert.verifyUrl), true, cert.title);
  }

  for (const cs of PORTFOLIO_DATA.caseStudies) {
    assert.ok(cs.cvFormula.context.length > 30, cs.id);
    assert.ok(cs.cvFormula.tools.length > 10, cs.id);
    assert.ok(cs.cvFormula.result.length > 30, cs.id);
    if (cs.repoUrl !== null) {
      assert.equal(isSafeExternalUrl(cs.repoUrl), true, cs.id);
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

  assert.equal(PORTFOLIO_DATA.socTools.length, 6);
  for (const tool of PORTFOLIO_DATA.socTools) {
    assert.ok(tool.name.length > 5 && tool.description.length > 15, tool.id);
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
