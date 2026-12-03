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

/**
 * Decodes common CTF / packet-forensics payload encodings purely in JS.
 *
 * @param {'base64-decode' | 'base64-encode' | 'hex-decode' | 'rot13' | 'url-decode' | 'xor'} mode
 * @param {string} input
 * @param {string} [xorKey]
 * @returns {string}
 */
export function decodeTransform(mode, input, xorKey = '') {
  const raw = String(input || '');
  if (!raw.trim()) {
    return '';
  }

  if (mode === 'rot13') {
    return raw.replace(/[a-zA-Z]/g, (c) => {
      const base = c <= 'Z' ? 65 : 97;
      return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base);
    });
  }

  if (mode === 'url-decode') {
    try {
      return decodeURIComponent(raw);
    } catch {
      return 'Invalid percent-encoded input.';
    }
  }

  if (mode === 'base64-encode') {
    const bytes = new TextEncoder().encode(raw);
    let bin = '';
    for (const b of bytes) {
      bin += String.fromCharCode(b);
    }
    return btoa(bin);
  }

  if (mode === 'base64-decode') {
    try {
      const clean = raw.replace(/\s+/g, '');
      const bin = atob(clean);
      const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
      return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    } catch {
      return 'Invalid Base64 string.';
    }
  }

  if (mode === 'hex-decode') {
    const clean = raw.replace(/[^0-9a-fA-F]/g, '');
    if (clean.length < 2 || clean.length % 2 !== 0) {
      return 'Provide an even number of hexadecimal characters.';
    }
    const bytes = new Uint8Array(clean.length / 2);
    for (let i = 0; i < clean.length; i += 2) {
      bytes[i / 2] = parseInt(clean.slice(i, i + 2), 16);
    }
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  }

  if (mode === 'xor') {
    const key = String(xorKey || '').trim();
    if (!key) {
      return 'Enter an ASCII XOR key (e.g. 43419304 from Rogue Tower).';
    }
    // Support Base64 input if valid Base64, otherwise raw UTF-8 text
    let bytes;
    const trimmed = raw.trim();
    if (/^[A-Za-z0-9+/]+={0,2}$/.test(trimmed) && trimmed.length % 4 === 0) {
      try {
        const bin = atob(trimmed);
        bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
      } catch {
        bytes = new TextEncoder().encode(raw);
      }
    } else {
      bytes = new TextEncoder().encode(raw);
    }
    const keyBytes = new TextEncoder().encode(key);
    const out = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i += 1) {
      out[i] = bytes[i] ^ keyBytes[i % keyBytes.length];
    }
    return new TextDecoder('utf-8', { fatal: false }).decode(out);
  }

  return raw;
}

const MAGIC_SIGNATURES = [
  { prefix: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], type: 'PNG Image' },
  { prefix: [0xff, 0xd8, 0xff], type: 'JPEG Image' },
  { prefix: [0x25, 0x50, 0x44, 0x46, 0x2d], type: 'PDF Document (%PDF-)' },
  { prefix: [0x50, 0x4b, 0x03, 0x04], type: 'ZIP / PKWARE Archive (or DOCX/APK/JAR)' },
  { prefix: [0x7f, 0x45, 0x4c, 0x46], type: 'ELF Executable (Linux)' },
  { prefix: [0x4d, 0x5a], type: 'PE / MZ Executable (Windows)' },
  { prefix: [0xd4, 0xc3, 0xb2, 0xa1], type: 'Libpcap Capture (Little-Endian .pcap)' },
  { prefix: [0xa1, 0xb2, 0xc3, 0xd4], type: 'Libpcap Capture (Big-Endian .pcap)' },
  { prefix: [0x0a, 0x0d, 0x0d, 0x0a], type: 'PCAP-NG Capture (.pcapng)' },
  { prefix: [0x45, 0x6c, 0x66, 0x46, 0x69, 0x6c, 0x65], type: 'Windows Event Log (.evtx)' },
  { prefix: [0x1f, 0x8b, 0x08], type: 'GZIP Compressed Archive (.gz)' },
];

/**
 * Inspects leading bytes to identify file format and returns hex header string.
 *
 * @param {Uint8Array} bytes
 * @returns {{ detectedType: string, hexHeader: string }}
 */
export function detectMagicSignature(bytes) {
  const slice = bytes instanceof Uint8Array ? bytes.subarray(0, 16) : new Uint8Array(0);
  const hexHeader = Array.from(slice)
    .map((b) => b.toString(16).toUpperCase().padStart(2, '0'))
    .join(' ');

  for (const sig of MAGIC_SIGNATURES) {
    if (slice.length >= sig.prefix.length && sig.prefix.every((b, idx) => slice[idx] === b)) {
      return { detectedType: sig.type, hexHeader };
    }
  }
  return { detectedType: 'Plaintext / Unknown Binary', hexHeader };
}

/**
 * Computes SHA-256 hex digest using Web Crypto API.
 *
 * @param {ArrayBuffer | Uint8Array} buffer
 * @returns {Promise<string>}
 */
export async function computeSha256Hex(buffer) {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    return 'Web Crypto unavailable';
  }
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
