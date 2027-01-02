#!/usr/bin/env node

/**
 * Unit checks for scripts/utils/live-smoke.js: the list of checks that
 * `pnpm run smoke` makes against the live site, and how a response is judged.
 * No network. The live run itself is scripts/deploy/smoke-live.js.
 */

const assert = require('assert');
const { buildSmokeChecks, evaluateResponse, sameLocation } = require('../utils/live-smoke');
const { test } = require('node:test');

const fixture = {
  redirects: [{ from: '/old/', to: '/new/' }, { from: '/resume', to: 'https://misc.example.com/r.pdf' }],
  shortlinks: [{ slug: 'JP', to: 'https://example.com/' }],
  retiredListUrls: ['/portfolio/acme/'],
  sitemapUrls: ['https://example.com/', 'https://example.com/2026/10/28/a-post/', 'https://example.com/portfolio/a-piece/', 'https://example.com/page/2/'],
  rootFiles: ['google123.html', 'abc.txt'],
  nonce: 'n0nce',
};
const base = 'https://example.com';
const byGroup = (g) => buildSmokeChecks(fixture).filter((c) => c.group === g);

test('one redirect check per redirects.yaml entry', () => {
  assert.deepStrictEqual(byGroup('redirects').map((c) => c.path), ['/old/', '/resume']);
  assert.strictEqual(byGroup('redirects')[0].expect.status, 301);
});

test('retired lists are checked with and without the slash', () => {
  assert.deepStrictEqual(byGroup('retired-lists').map((c) => c.path), ['/portfolio/acme/', '/portfolio/acme', '/portfolio/acme/smoke-n0nce/']);
  assert.strictEqual(byGroup('retired-lists')[2].expect.location, '/portfolio/smoke-n0nce/');
});

test('a copy that isn\'t there leads to the original piece', () => {
  const [check] = byGroup('portfolio-copies');
  assert.strictEqual(check.path, '/portfolio/smoke-n0nce/a-piece/');
  assert.deepStrictEqual(check.expect, { status: 302, location: '/portfolio/a-piece/' });
});

test('the 404 path carries the nonce, so no cache has seen it', () => {
  assert.strictEqual(byGroup('error-page')[0].path, '/smoke-n0nce/');
});

test('root files come from the list passed in', () => {
  const paths = byGroup('root-files').map((c) => c.path);
  assert.ok(paths.includes('/google123.html') && paths.includes('/abc.txt'));
});

test('page sample takes one URL per template pattern from the sitemap', () => {
  const paths = byGroup('pages').map((c) => c.path);
  assert.ok(paths.includes('/2026/10/28/a-post/') && paths.includes('/portfolio/a-piece/') && paths.includes('/page/2/'));
});

test('a page that browsers may keep fails', () => {
  const [check] = byGroup('pages');
  const answer = (cacheControl) => evaluateResponse(check, { status: 200, headers: { 'cache-control': cacheControl }, body: '<main id="main"></main></html>' }, base);
  assert.deepStrictEqual(answer('max-age=0'), []);
  assert.strictEqual(answer('max-age=14400').length, 1);
});

test('a relative Location target matches an absolute Location header', () => {
  assert.strictEqual(sameLocation('https://example.com/new/', '/new/', base), true);
  assert.strictEqual(sameLocation('https://example.com/new', '/new/', base), true);
  assert.strictEqual(sameLocation('https://other.example.com/new/', '/new/', base), false);
});

test('evaluateResponse reports status, location, header, and body failures', () => {
  const c = { group: 'x', path: '/a', expect: { status: 301, location: '/b/', headers: { 'x-frame-options': 'SAMEORIGIN' }, includes: ['needle'] } };
  assert.deepStrictEqual(evaluateResponse(c, { status: 301, headers: { location: 'https://example.com/b/', 'x-frame-options': 'sameorigin' }, body: 'a needle' }, base), []);
  assert.strictEqual(evaluateResponse(c, { status: 200, headers: {}, body: '' }, base).length, 4);
});

test('notStatus fails only on that status', () => {
  const c = { group: 'blocked', path: '/.env', expect: { notStatus: 200 } };
  assert.deepStrictEqual(evaluateResponse(c, { status: 403, headers: {}, body: '' }, base), []);
  assert.strictEqual(evaluateResponse(c, { status: 200, headers: {}, body: '' }, base).length, 1);
});
