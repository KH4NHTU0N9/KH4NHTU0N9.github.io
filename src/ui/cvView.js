import { createEl, createSafeLink, isSafeExternalUrl } from '../utils/security.js';
import { PORTFOLIO_DATA } from '../data/portfolioData.js';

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
