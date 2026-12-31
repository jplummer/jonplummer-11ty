#!/usr/bin/env node

/**
 * Every page shows its title exactly once.
 *
 * Two templates can print a page's title: base.njk does it for anything tagged
 * `page`, and layouts/page.njk (or a page that writes its own articles, like
 * /hire/) prints one inside an article and sets `ownArticles` so base.njk
 * skips its own. A missing flag shows the title twice; a wrong condition in
 * base.njk shows none. Portfolio lists after the first shipped with no title
 * until 2026-12-31, and nothing looked.
 *
 * Only direct children of main count, so the page previews nested in the
 * /color/ and /type/ labs are left out on purpose.
 */

const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');
const { addFile, addIssue } = require('../utils/test-results');
const { runTest } = require('../utils/test-runner-helper');

const SITE = path.join(__dirname, '..', '..', '_site');
const TITLES = 'main > h1, main > article > header > h1';

function builtPages() {
  return fs.readdirSync(SITE, { recursive: true })
    .filter((file) => file.endsWith('.html'))
    .sort();
}

function checkPage(result, relativePath) {
  const fullPath = path.join(SITE, relativePath);
  const html = fs.readFileSync(fullPath, 'utf8');
  // Cheap filter first: most of the site is posts, and parsing them is slow.
  if (!/<main[^>]*data-tags="[^"]*\bpage\b/.test(html)) return;

  // The home page and its older pages list posts and have no title of their own.
  if (relativePath === 'index.html' || /^page\/\d+\/index\.html$/.test(relativePath)) return;

  const $ = cheerio.load(html);
  const file = addFile(result, fullPath, relativePath);
  const titles = $(TITLES).toArray().map((el) => $(el).text().trim());

  const fail = (message) => addIssue(file, { type: 'page-titles', message, ruleId: 'page-title-once' });
  if (titles.length === 0) fail('page shows no title');
  new Set(titles.filter((title, i) => titles.indexOf(title) !== i))
    .forEach((title) => fail(`page shows its title twice: ${title}`));
}

runTest({
  testType: 'page-titles',
  testName: 'Page titles',
  requiresSite: true,
  validateFn: (result) => builtPages().forEach((page) => checkPage(result, page)),
});
