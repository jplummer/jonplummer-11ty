#!/usr/bin/env node

/**
 * Checks the copies of portfolio pieces that each list other than `main` gets at
 * /portfolio/<list>/<slug>/ (src/portfolio-copies.njk). A list has a copy of every
 * portfolio piece on it and no others; each copy matches its original (title,
 * description, share image, and article) apart from links to pieces on the same
 * list, and is noindex; and no page open to search
 * links to a hidden list or its copies. The list's page and its copies carry a banner
 * saying what the list is for, and no other page does. Paging is checked by `test portfolio-paging`.
 * Needs `_site/`.
 */

const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');
const { addFile, addIssue } = require('../utils/test-results');
const { runTest } = require('../utils/test-runner-helper');
const { loadPortfolios, portfolioPages, listCopies } = require('../../eleventy/utils/portfolios');

const SITE = path.join(__dirname, '..', '..', '_site');
const read = (url) => fs.readFileSync(path.join(SITE, url, 'index.html'), 'utf8');
const isNoindex = (html) => /<meta name="robots" content="[^"]*\bnoindex\b/.test(html);
const TYPE = 'portfolio-copies';
const BANNER = 'main > p.portfolio-banner:first-child';

/** The article, with links to the list's copies pointed back at the originals. */
function articleOf(html, copies = []) {
  const $ = cheerio.load(html);
  const originals = new Map(copies.map(({ url, piece }) => [url, piece]));
  $('article.portfolio-detail a').each((_, a) => {
    const [url, hash] = ($(a).attr('href') || '').split('#');
    if (originals.has(url)) $(a).attr('href', originals.get(url) + (hash ? `#${hash}` : ''));
  });
  return $.html('article.portfolio-detail');
}

/** What a search result or a shared link shows, which comes from the original. */
function headOf(html) {
  const $ = cheerio.load(html);
  return ['title', 'meta[name="description"]', 'meta[property="og:title"]', 'meta[property="og:description"]', 'meta[property="og:image"]']
    .map((selector) => $(selector).attr('content') || $(selector).first().text());
}

/** The banner's text and where its link goes, or '' without one. */
function bannerOf(html) {
  const $ = cheerio.load(html);
  const banner = $(BANNER);
  return banner.length ? `${banner.text().trim().replace(/\s+/g, ' ')} → ${banner.find('a').attr('href')}` : '';
}

/** Hrefs in the article that name a piece on the list but lead to its original. */
function strayLinks(html, copies) {
  const $ = cheerio.load(html);
  const pieces = new Set(copies.map(({ piece }) => piece));
  return $('article.portfolio-detail a').map((_, a) => $(a).attr('href')).get()
    .filter((href) => pieces.has((href || '').split('#')[0]));
}

runTest({
  testType: TYPE,
  testName: 'Portfolio copies',
  requiresSite: true,
  validateFn: (result) => {
    const hidden = new Set();
    const withBanner = new Set();

    for (const list of portfolioPages(loadPortfolios(), 'build')) {
      const copies = listCopies(list);
      const listFile = addFile(result, path.join(SITE, list.url, 'index.html'), list.url);
      const built = fs.readdirSync(path.join(SITE, list.url), { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => `${list.url}${entry.name}/`);
      const count = list.pieces.length;
      const listBanner = `I picked these ${count} pieces ${list.purpose}. See my main portfolio → /portfolio/`;
      const copyBanner = `This is one of ${count} pieces I picked ${list.purpose}. See them all → ${list.url}`;
      if (bannerOf(read(list.url)) !== listBanner) {
        addIssue(listFile, { type: TYPE, message: `expected the banner "${listBanner}", found "${bannerOf(read(list.url))}"`, ruleId: 'portfolio-copies-banner' });
      }
      if (!list.indexed) hidden.add(list.url);
      withBanner.add(path.join(list.url, 'index.html').slice(1));
      const expected = new Set(copies.map(({ url }) => url));
      for (const url of built.filter((u) => !expected.has(u))) {
        addIssue(listFile, { type: TYPE, message: `${url} was built, but the list has no such piece`, ruleId: 'portfolio-copies-extra' });
      }

      for (const { url, piece } of copies) {
        const file = addFile(result, path.join(SITE, url, 'index.html'), url);
        const issue = (ruleId, message) => addIssue(file, { type: TYPE, message, ruleId });
        if (!built.includes(url)) {
          issue('portfolio-copies-missing', `no copy of ${piece}`);
          continue;
        }
        const html = read(url);
        if (!list.indexed) hidden.add(url);
        if (!isNoindex(html)) issue('portfolio-copies-noindex', 'a copy must be noindex');
        if (bannerOf(html) !== copyBanner) issue('portfolio-copies-banner', `expected the banner "${copyBanner}", found "${bannerOf(html)}"`);
        if (articleOf(html, copies) !== articleOf(read(piece))) issue('portfolio-copies-content', `differs from ${piece}`);
        if (headOf(html).join('|') !== headOf(read(piece)).join('|')) issue('portfolio-copies-head', `title, description, or share image differs from ${piece}`);
        const stray = strayLinks(html, copies);
        if (stray.length) issue('portfolio-copies-links', `links to originals that have copies on this list: ${stray.join(', ')}`);
      }
    }

    for (const entry of fs.readdirSync(SITE, { recursive: true })) {
      if (!entry.endsWith('.html')) continue;
      const html = fs.readFileSync(path.join(SITE, entry), 'utf8');
      if (isNoindex(html)) continue;
      if (html.includes('portfolio-banner') && !withBanner.has(entry)) {
        addIssue(addFile(result, path.join(SITE, entry), entry), { type: TYPE, message: 'only a list and its copies have a banner', ruleId: 'portfolio-copies-banner' });
      }
      const leaks = [...html.matchAll(/href="([^"#]+)/g)].map((m) => m[1]).filter((href) => hidden.has(href));
      if (leaks.length) {
        const file = addFile(result, path.join(SITE, entry), entry);
        addIssue(file, { type: TYPE, message: `a public page links to a hidden list or its copy: ${leaks[0]}`, ruleId: 'portfolio-copies-leak' });
      }
    }
  },
});
