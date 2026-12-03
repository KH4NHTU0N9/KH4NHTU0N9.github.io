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

/**
 * Computes Shannon entropy (bits per character) and classifies DNS tunneling
 * indicators using the IAO202 thresholds (H > 3.5 or label length > 50).
 *
 * @param {string} text
 * @returns {{ entropy: number, length: number, flagged: boolean, reasons: string[] }}
 */
export function computeShannonEntropy(text) {
  const s = String(text || '').trim();
  if (!s) {
    return { entropy: 0, length: 0, flagged: false, reasons: [] };
  }
  const freq = new Map();
  for (const ch of s) {
    freq.set(ch, (freq.get(ch) || 0) + 1);
  }
  let entropy = 0;
  for (const count of freq.values()) {
    const p = count / s.length;
    entropy -= p * Math.log2(p);
  }
  const rounded = Math.round(entropy * 1000) / 1000;
  const reasons = [];
  if (rounded > 3.5) {
    reasons.push('Entropy > 3.5 bits/char');
  }
  if (s.length > 50) {
    reasons.push('Length > 50 chars');
  }
  return {
    entropy: rounded,
    length: s.length,
    flagged: reasons.length > 0,
    reasons,
  };
}

/**
 * Evaluates beacon periodicity from either raw numeric delta-t intervals (seconds)
 * or epoch/ISO timestamps. Flags automated C2 beaconing when CV < 0.01.
 *
 * @param {string} rawInput
 * @returns {{
 *   count: number,
 *   mean: number,
 *   std: number,
 *   cv: number,
 *   isPeriodicBeacon: boolean,
 *   error: string | null
 * }}
 */
export function analyzeBeaconIntervals(rawInput) {
  const tokens = String(rawInput || '')
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  if (tokens.length < 2) {
    return { count: 0, mean: 0, std: 0, cv: 0, isPeriodicBeacon: false, error: 'Provide at least 2 intervals (in seconds) or ISO timestamps.' };
  }

  let deltas = [];
  const allNumbers = tokens.every((t) => /^\d+(?:\.\d+)?$/.test(t));
  if (allNumbers) {
    deltas = tokens.map(Number);
  } else {
    const times = tokens.map((t) => Date.parse(t));
    if (times.some((ms) => Number.isNaN(ms))) {
      return { count: 0, mean: 0, std: 0, cv: 0, isPeriodicBeacon: false, error: 'Mixed or invalid input. Enter space/comma-separated seconds (e.g. 37.001 36.999) or ISO timestamps.' };
    }
    times.sort((a, b) => a - b);
    for (let i = 1; i < times.length; i += 1) {
      deltas.push((times[i] - times[i - 1]) / 1000);
    }
  }

  if (deltas.length < 2) {
    return { count: deltas.length, mean: 0, std: 0, cv: 0, isPeriodicBeacon: false, error: 'Need at least 2 intervals to compute standard deviation.' };
  }

  const mean = deltas.reduce((acc, v) => acc + v, 0) / deltas.length;
  const variance = deltas.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (deltas.length - 1);
  const std = Math.sqrt(variance);
  const cv = mean > 0 ? std / mean : 0;

  return {
    count: deltas.length,
    mean: Math.round(mean * 10000) / 10000,
    std: Math.round(std * 10000) / 10000,
    cv: Math.round(cv * 1000000) / 1000000,
    isPeriodicBeacon: cv > 0 && cv < 0.01,
    error: null,
  };
}
