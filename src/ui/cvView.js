import { createEl, createSafeLink, isSafeExternalUrl } from '../utils/security.js?v=pf38';
import { PORTFOLIO_DATA } from '../data/portfolioData.js?v=pf38';

/**
 * Builds the ordered list of clickable contact/profile links for the A4 CV header.
 * Automatically omits LinkedIn when left blank so no broken placeholder renders.
 *
 * @param {typeof PORTFOLIO_DATA} data
 * @returns {Array<{ label: string, href: string, allowMailto?: boolean, allowTel?: boolean }>}
 */
export function buildCvHeaderLinks(data = PORTFOLIO_DATA) {
  const { profile } = data;
  const links = [
    { label: profile.phoneDisplay, href: profile.phoneHref, allowTel: true },
    { label: profile.email, href: `mailto:${profile.email}`, allowMailto: true },
    { label: 'github.com/KH4NHTU0N9', href: profile.links.github },
    { label: 'kh4nhtu0n9.github.io', href: profile.links.portfolio },
    { label: 'CyLab / picoCTF (88 Solved)', href: profile.links.cylab },
    { label: 'TryHackMe', href: profile.links.tryhackme },
  ];

  if (isSafeExternalUrl(profile.links.linkedin)) {
    links.push({ label: 'LinkedIn', href: profile.links.linkedin });
  }
  return links;
}

/**
 * Creates a standard A4 CV section block with bottom border heading.
 *
 * @param {string} title
 * @returns {HTMLElement}
 */
function createCvSection(title) {
  const sec = createEl('section', 'cv-sec');
  sec.appendChild(createEl('h2', 'cv-sec__title', title));
  return sec;
}

/**
 * Renders the complete 1-page A4 ATS-friendly CV document inside `rootEl`.
 * Used identically by standalone `cv.html` and the portfolio's printable modal.
 *
 * @param {HTMLElement} rootEl
 * @param {typeof PORTFOLIO_DATA} [data]
 */
export function renderCvSheet(rootEl, data = PORTFOLIO_DATA) {
  if (!rootEl) {
    return;
  }
  rootEl.textContent = '';

  const { profile, caseStudies, credentials, cvSkillsRows } = data;
  const sheet = createEl('article', 'cv-a4-sheet');

  // 1. Header & Technical Links
  const head = createEl('header', 'cv-head');
  const titleRow = createEl('div', 'cv-head__top');
  const nameEl = createEl('h1', 'cv-head__name', profile.fullName.toUpperCase());
  const roleEl = createEl('span', 'cv-head__role', `${profile.targetRole} · ${profile.secondaryRoles}`);
  titleRow.append(nameEl, roleEl);
  head.appendChild(titleRow);

  const contactBar = createEl('div', 'cv-head__links');
  contactBar.appendChild(createEl('span', 'cv-head__loc', profile.location));
  for (const item of buildCvHeaderLinks(data)) {
    contactBar.appendChild(createEl('span', 'cv-head__sep', '·'));
    contactBar.appendChild(
      createSafeLink(item.href, 'cv-head__link', item.label, {
        allowMailto: Boolean(item.allowMailto),
        allowTel: Boolean(item.allowTel),
      }),
    );
  }
  head.appendChild(contactBar);
  sheet.appendChild(head);

  // 2. Career Objective
  const objSec = createCvSection('CAREER OBJECTIVE');
  objSec.appendChild(createEl('p', 'cv-prose', profile.careerObjective));
  sheet.appendChild(objSec);

  // 3. Technical Skills
  const skillSec = createCvSection('TECHNICAL SKILLS');
  const skillTable = createEl('div', 'cv-skills');
  for (const row of cvSkillsRows) {
    const line = createEl('div', 'cv-skills__row');
    line.appendChild(createEl('span', 'cv-skills__label', `${row.label}:`));
    line.appendChild(createEl('span', 'cv-skills__val', row.value));
    skillTable.appendChild(line);
  }
  skillSec.appendChild(skillTable);
  sheet.appendChild(skillSec);

  // 4. Selected Projects & Labs (Top 4 SOC/DFIR/Network/Linux Projects)
  const projSec = createCvSection('SECURITY PROJECTS & HANDS-ON LABS');
  const featured = caseStudies.filter((c) => c.featuredOnCv).slice(0, 4);

  for (const proj of featured) {
    const item = createEl('div', 'cv-proj');

    const projHead = createEl('div', 'cv-proj__head');
    const leftTitle = createEl('div', 'cv-proj__title-wrap');
    leftTitle.appendChild(createEl('strong', 'cv-proj__title', proj.cvTitle || proj.title));
    if (proj.repoUrl && isSafeExternalUrl(proj.repoUrl)) {
      leftTitle.appendChild(createEl('span', 'cv-head__sep', '·'));
      leftTitle.appendChild(createSafeLink(proj.repoUrl, 'cv-inline-link', 'GitHub ↗'));
    } else if (proj.reportUrl && isSafeExternalUrl(proj.reportUrl, { allowRelativeAsset: true })) {
      leftTitle.appendChild(createEl('span', 'cv-head__sep', '·'));
      leftTitle.appendChild(
        createSafeLink(proj.reportUrl, 'cv-inline-link', 'Report ↗', {
          allowRelativeAsset: true,
          openInNewTab: true,
        }),
      );
    }
    projHead.appendChild(leftTitle);
    projHead.appendChild(createEl('span', 'cv-proj__meta', `${proj.cvRole || proj.role} | ${proj.timeframe}`));
    item.appendChild(projHead);

    const bullets = createEl('ul', 'cv-bullets');
    const liContext = createEl('li', 'cv-bullets__item');
    liContext.append(
      createEl('strong', '', 'Scope & Tools: '),
      document.createTextNode(proj.cvFormula.context),
    );
    const liResult = createEl('li', 'cv-bullets__item');
    liResult.append(
      createEl('strong', '', 'Outcome: '),
      document.createTextNode(proj.cvFormula.result),
    );
    bullets.append(liContext, liResult);
    item.appendChild(bullets);

    projSec.appendChild(item);
  }
  sheet.appendChild(projSec);

  // 5. Achievements & Activities
  const actSec = createCvSection('ACHIEVEMENTS, CTF & ACTIVITIES');
  const actList = createEl('ul', 'cv-bullets');

  const liCtf = createEl('li', 'cv-bullets__item');
  liCtf.append(
    createEl('strong', '', 'CyLab Security Academy (picoCTF): '),
    document.createTextNode(
      'Solved 88 challenges (43 Easy, 44 Medium, 1 Hard) across 9 completed paths; authored 25+ documented Forensics & Network CTF write-ups (BitLocker RAM VMK, TSK timelines, Wireshark XOR/PCAP, Windows EVTX, Git recovery).',
    ),
  );
  actList.appendChild(liCtf);

  const liClub = createEl('li', 'cv-bullets__item');
  liClub.append(
    createEl('strong', '', 'Clubs & Academic Research: '),
    document.createTextNode(
      'Active Member of FIA Club (Amazing Search Skills Cert, Oct 2026) & F-Code Club (FPTU HCMC); Co-author, FPTU Student Scientific Research (Summer 2026, Team Ad Astra — ChatGPT in Academic Writing among Vietnamese EFL Students).',
    ),
  );
  actList.appendChild(liClub);

  actSec.appendChild(actList);
  sheet.appendChild(actSec);

  // 6. Education & Certifications
  const eduSec = createCvSection('EDUCATION & CERTIFICATIONS');
  const eduHead = createEl('div', 'cv-proj__head');
  const eduTitle = createEl('strong', 'cv-proj__title', `${profile.university} — ${profile.degree}`);
  const eduMeta = createEl('span', 'cv-proj__meta', `${profile.period} | ID: ${profile.studentId}`);
  eduHead.append(eduTitle, eduMeta);
  eduSec.appendChild(eduHead);

  const eduList = createEl('ul', 'cv-bullets');
  const liGpa = createEl('li', 'cv-bullets__item');
  liGpa.append(
    createEl('strong', '', 'Academic Standing: '),
    document.createTextNode(
      `Current GPA: ${profile.gpa} · 2× Honorable Student of Trimester (Spring 2026 & Summer 2026, FPTU Rector Decisions).`,
    ),
  );
  eduList.appendChild(liGpa);

  const liCisco = createEl('li', 'cv-bullets__item');
  liCisco.append(createEl('strong', '', 'Cisco NetAcad (Credly): '));
  (credentials.cisco || []).forEach((cert, idx) => {
    if (idx > 0) {
      liCisco.appendChild(document.createTextNode(' · '));
    }
    liCisco.appendChild(createSafeLink(cert.verifyUrl, 'cv-inline-link', `${cert.title} (${cert.date})`));
  });
  eduList.appendChild(liCisco);

  const liCoursera = createEl('li', 'cv-bullets__item');
  liCoursera.append(createEl('strong', '', 'Coursera Verified: '));
  credentials.coursera.forEach((cert, idx) => {
    if (idx > 0) {
      liCoursera.appendChild(document.createTextNode(' · '));
    }
    liCoursera.appendChild(createSafeLink(cert.verifyUrl, 'cv-inline-link', `${cert.title} (${cert.date})`));
  });
  eduList.appendChild(liCoursera);

  const liLangMos = createEl('li', 'cv-bullets__item');
  liLangMos.append(
    createEl('strong', '', 'Language & Productivity: '),
    document.createTextNode('TOEFL ITP 517 (2023) · Microsoft Office Specialist (MOS): Word, Excel, PowerPoint.'),
  );
  eduList.appendChild(liLangMos);

  eduSec.appendChild(eduList);
  sheet.appendChild(eduSec);

  rootEl.appendChild(sheet);
}
