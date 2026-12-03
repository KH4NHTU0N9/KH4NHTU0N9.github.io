/**
 * Security & DOM utilities for static portfolio rendering.
 * Enforces an explicit URL protocol allowlist and text-only DOM construction.
 */

const MAILTO_RE = /^mailto:[^\s@/?#]+@[^\s@/?#]+\.[^\s@/?#]+$/i;
const TEL_RE = /^tel:\+?[0-9\s-]{7,20}$/;

/**
 * Validates external or contact URLs using an explicit protocol allowlist.
 * Rejects `javascript:`, `data:`, `http:`, and malformed URLs.
 *
 * @param {unknown} rawUrl
 * @param {{ allowMailto?: boolean, allowTel?: boolean, allowRelativeHtml?: boolean }} [options]
 * @returns {boolean}
 */
export function isSafeExternalUrl(rawUrl, options = {}) {
  if (typeof rawUrl !== 'string') {
    return false;
  }
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return false;
  }
  if (options.allowMailto && MAILTO_RE.test(trimmed)) {
    return true;
  }
  if (options.allowTel && TEL_RE.test(trimmed)) {
    return true;
  }
  if (options.allowRelativeHtml && /^(?:\.\/)?[a-z0-9._/-]+\.html(?:[?#][^\s]*)?$/i.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}
