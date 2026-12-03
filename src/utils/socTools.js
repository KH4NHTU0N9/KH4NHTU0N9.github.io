/**
 * Pure client-side SOC & DFIR analysis utilities.
 * All computations execute locally in the browser with zero network transmission.
 */

const IPV4_RE = /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g;
const URL_RE = /\bhttps?:\/\/[^\s"'<>]+/gi;
const DOMAIN_RE = /\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,15}|local)\b/gi;
const SHA256_RE = /\b[a-f0-9]{64}\b/gi;
const MD5_RE = /\b[a-f0-9]{32}\b/gi;

/**
 * Extracts deduplicated network & hash indicators from raw text and defangs
 * URLs, IPs, and domains for safe SOC ticket documentation.
 *
 * @param {string} rawText
 * @returns {{
 *   urls: string[],
 *   ips: string[],
 *   domains: string[],
 *   sha256: string[],
 *   md5: string[],
 *   total: number
 * }}
 */
export function extractAndDefangIocs(rawText) {
  const input = String(rawText || '');
  const uniq = (arr) => [...new Set(arr)];

  const urls = uniq(input.match(URL_RE) || []).map((u) =>
    u.replace(/^https?:\/\//i, (m) => (m.toLowerCase().startsWith('https') ? 'hxxps://' : 'hxxp://')).replace(/\./g, '[.]'),
  );
  const ips = uniq(input.match(IPV4_RE) || []).map((ip) => ip.replace(/\./g, '[.]'));
  const domains = uniq((input.match(DOMAIN_RE) || []).map((d) => d.toLowerCase())).map((d) =>
    d.replace(/\./g, '[.]'),
  );
  const sha256 = uniq((input.match(SHA256_RE) || []).map((h) => h.toLowerCase()));
  const md5 = uniq((input.match(MD5_RE) || []).map((h) => h.toLowerCase()));

  return {
    urls,
    ips,
    domains,
    sha256,
    md5,
    total: urls.length + ips.length + domains.length + sha256.length + md5.length,
  };
}
