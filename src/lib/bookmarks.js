const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const SLUG_PATTERN = /^mona-[0-9A-Za-z]{1,12}$/;

export function normalizeUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new TypeError('Enter a URL to bookmark.');
  }

  const input = value.trim();
  const hasScheme = /^[a-z][a-z\d+.-]*:\/\//i.test(input);
  const parsed = new URL(hasScheme ? input : `https://${input}`);

  if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname) {
    throw new TypeError('Enter a valid HTTP or HTTPS URL.');
  }

  return parsed.pathname === '/' && !parsed.search && !parsed.hash
    ? parsed.href.slice(0, -1)
    : parsed.href;
}

export function slugFromBytes(bytes) {
  if (!bytes || bytes.length === 0) {
    throw new TypeError('Slug generation requires random bytes.');
  }

  return `mona-${Array.from(bytes, (byte) => BASE62[byte % BASE62.length]).join('')}`;
}

export function formatBookmark(bookmark) {
  return `${bookmark.url} :: ${bookmark.slug}`;
}

function validateBookmark(value) {
  if (
    value === null ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    typeof value.url !== 'string' ||
    typeof value.slug !== 'string' ||
    !SLUG_PATTERN.test(value.slug)
  ) {
    return null;
  }

  try {
    return { url: normalizeUrl(value.url), slug: value.slug };
  } catch {
    return null;
  }
}

export function loadBookmarks(serialized) {
  if (typeof serialized !== 'string' || serialized.trim() === '') {
    return [];
  }

  try {
    const parsed = JSON.parse(serialized);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.map(validateBookmark).filter((bookmark) => bookmark !== null);
  } catch {
    return [];
  }
}
