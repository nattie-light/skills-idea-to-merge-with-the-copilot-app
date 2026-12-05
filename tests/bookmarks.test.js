import test from 'node:test';
import assert from 'node:assert/strict';
import { formatBookmark, loadBookmarks, normalizeUrl } from '../src/lib/bookmarks.js';

test('normalizes URLs with or without an https scheme to the same value', () => {
  assert.equal(normalizeUrl('www.example.com'), 'https://www.example.com');
  assert.equal(normalizeUrl('https://www.example.com'), 'https://www.example.com');
  assert.equal(normalizeUrl('example.com:8443/path'), 'https://example.com:8443/path');
});

test('recovers safely from empty, corrupted, legacy, and non-array storage values', () => {
  for (const value of [
    null,
    '',
    '   ',
    '{corrupted',
    JSON.stringify(['https://legacy.example']),
    JSON.stringify({ url: 'https://example.com', slug: 'mona-7fk2' }),
  ]) {
    assert.deepEqual(loadBookmarks(value), []);
  }
});

test('drops malformed entries while retaining valid bookmark objects', () => {
  assert.deepEqual(
    loadBookmarks(
      JSON.stringify([
        { url: 'www.example.com', slug: 'mona-7fk2' },
        { url: 'javascript:alert(1)', slug: 'mona-abc1' },
        { url: 'https://example.org', slug: 'legacy-id' },
        null,
      ]),
    ),
    [{ url: 'https://www.example.com', slug: 'mona-7fk2' }],
  );
});

test('formats a saved bookmark with the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
    'https://www.example.com :: mona-7fk2',
  );
});
