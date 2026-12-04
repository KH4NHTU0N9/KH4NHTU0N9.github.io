/**
 * Security & DOM utilities for static portfolio rendering.
 * Enforces an explicit URL protocol allowlist and text-only DOM construction.
 */

const MAILTO_RE = /^mailto:[^\s@/?#]+@[^\s@/?#]+\.[^\s@/?#]+$/i;
const TEL_RE = /^tel:\+?[0-9\s-]{7,20}$/;
const RELATIVE_HTML_RE = /^(?:\.\/)?[a-z0-9._/-]+\.html(?:[?#][^\s]*)?$/i;
const RELATIVE_ASSET_RE = /^(?:\.\/)?assets\/(?:certs|reports)\/[a-z0-9._-]+\.(?:jpe?g|png|webp|pdf)$/i;

/**
 * Validates external or contact URLs using an explicit protocol allowlist.
 * Rejects `javascript:`, `data:`, `http:`, and malformed URLs.
 *
 * @param {unknown} rawUrl
 * @param {{ allowMailto?: boolean, allowTel?: boolean, allowRelativeHtml?: boolean, allowRelativeAsset?: boolean }} [options]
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
  if (options.allowRelativeHtml && !trimmed.includes('..') && RELATIVE_HTML_RE.test(trimmed)) {
    return true;
  }
  if (options.allowRelativeAsset && !trimmed.includes('..') && RELATIVE_ASSET_RE.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

/**
 * Creates a DOM element with optional class name and plain text content.
 *
 * @param {string} tag
 * @param {string} [className]
 * @param {string | number | null} [text]
 * @returns {HTMLElement}
 */
export function createEl(tag, className = '', text = null) {
  const node = document.createElement(tag);
  if (className) {
    node.className = className;
  }
  if (text !== undefined && text !== null) {
    node.textContent = String(text);
  }
  return node;
}

/**
 * Creates an anchor element only when the href passes strict URL validation;
 * otherwise degrades safely to a non-interactive span.
 *
 * @param {string} href
 * @param {string} className
 * @param {string} label
 * @param {{ allowMailto?: boolean, allowTel?: boolean, allowRelativeHtml?: boolean, allowRelativeAsset?: boolean, openInNewTab?: boolean, ariaLabel?: string }} [options]
 * @returns {HTMLElement}
 */
export function createSafeLink(href, className, label, options = {}) {
  if (!isSafeExternalUrl(href, options)) {
    return createEl('span', className, label);
  }
  const anchor = createEl('a', className, label);
  anchor.href = href.trim();
  if (options.ariaLabel) {
    anchor.setAttribute('aria-label', options.ariaLabel);
  }
  const lower = href.trim().toLowerCase();
  const isExternalHttps = lower.startsWith('https://');
  if (isExternalHttps || options.openInNewTab) {
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
  }
  return anchor;
}
