#!/usr/bin/env node

/**
 * The header nav: which link each page belongs under, and the markup that
 * shows it (aria-current on the link, .nav-here for the red block).
 */

const { test } = require('node:test');
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');
const { navSection } = require('../../eleventy/utils/nav-section');

const SITE = path.join(__dirname, '..', '..', '_site');
const COLUMNS = ['/', '/about/', '/portfolio/', '/hire/'];

test('the home page, its older pages, and posts belong to home', () => {
  for (const url of ['/', '/page/2/', '/2026/09/30/arguing-with-the-agent/']) {
    assert.strictEqual(navSection(url), '/', url);
  }
});

test('portfolio lists, case studies, and their copies belong to the portfolio', () => {
  for (const url of ['/portfolio/', '/portfolio/saas/', '/portfolio/call-review-console/', '/portfolio/saas/call-review-console/']) {
    assert.strictEqual(navSection(url), '/portfolio/', url);
  }
});

test('about and hire belong to themselves', () => {
  assert.strictEqual(navSection('/about/'), '/about/');
  assert.strictEqual(navSection('/hire/'), '/hire/');
});

test('pages outside the nav belong nowhere', () => {
  for (const url of ['/now/', '/sides/', '/sides/parker/', '/wisdom/', '/colophon/', '/404.html', '/portfolios/', '', undefined, false]) {
    assert.strictEqual(navSection(url), '', String(url));
  }
});

test('built pages mark their link and put the red block in its column', { skip: fs.existsSync(path.join(SITE, 'index.html')) ? false : 'no _site/ to look at' }, () => {
  const pages = {
    '/': ['/', 'page'],
    '/page/2/': ['/', 'true'],
    '/2026/09/30/arguing-with-the-agent/': ['/', 'true'],
    '/about/': ['/about/', 'page'],
    '/portfolio/': ['/portfolio/', 'page'],
    '/portfolio/velop-whole-home-wifi-system/': ['/portfolio/', 'true'],
    '/hire/': ['/hire/', 'page'],
    '/now/': null,
  };
  for (const [url, expected] of Object.entries(pages)) {
    const $ = cheerio.load(fs.readFileSync(path.join(SITE, url, 'index.html'), 'utf8'));
    const nav = $('body > header nav');
    const hrefs = nav.find('a').map((i, a) => $(a).attr('href')).get();
    assert.deepStrictEqual(hrefs, COLUMNS, `${url}: the same four links in the same order`);
    const current = nav.find('a[aria-current]').map((i, a) => [[$(a).attr('href'), $(a).attr('aria-current')]]).get();
    assert.deepStrictEqual(current, expected ? [expected] : [], `${url}: aria-current`);
    const block = nav.find('.nav-here').map((i, el) => $(el).attr('data-column')).get();
    assert.deepStrictEqual(block, expected ? [String(COLUMNS.indexOf(expected[0]) + 1)] : [], `${url}: red block`);
  }
});
