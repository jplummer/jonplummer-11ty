#!/usr/bin/env node

/**
 * Checks the cards on every built portfolio list: the group headings and cards
 * appear in the order src/_data/portfolios.yaml gives, and "Side project" labels
 * the side projects and nothing else. Outside `main`, a card opens the list's own
 * copy of the piece. Needs `_site/`.
 */

const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');
const { addFile, addIssue } = require('../utils/test-results');
const { runTest } = require('../utils/test-runner-helper');
const { loadPortfolios, mainList, portfolioPages, pieceUrlInList } = require('../../eleventy/utils/portfolios');

const SITE = path.join(__dirname, '..', '..', '_site');

function expectedOutline(list) {
  return list.groups.flatMap(({ heading, pieces }) => [
    ...(heading ? [`## ${heading}`] : []),
    ...pieces.map((url) => (url.startsWith('/sides/') ? `${url} [Side project]` : pieceUrlInList(url, list))),
  ]);
}

function builtOutline(html) {
  const $ = cheerio.load(html);
  return $('main h2, main .portfolio-item').map((_, el) => {
    if (el.tagName === 'h2') return `## ${$(el).text().trim()}`;
    const label = $(el).find('.portfolio-item-label').text().trim();
    return $(el).children('a').attr('href') + (label ? ` [${label}]` : '');
  }).get();
}

runTest({
  testType: 'portfolio-cards',
  testName: 'Portfolio cards',
  requiresSite: true,
  validateFn: (result) => {
    const lists = loadPortfolios();
    for (const list of [mainList(lists), ...portfolioPages(lists, 'build')]) {
      const htmlPath = path.join(SITE, list.url, 'index.html');
      const file = addFile(result, htmlPath, list.url);
      const expected = expectedOutline(list);
      const built = builtOutline(fs.readFileSync(htmlPath, 'utf8'));
      const at = Array.from({ length: Math.max(expected.length, built.length) }, (_, i) => i)
        .find((i) => expected[i] !== built[i]);
      if (at !== undefined) {
        addIssue(file, { type: 'portfolio-cards', message: `expected "${expected[at]}" at position ${at + 1}, found "${built[at]}"`, ruleId: 'portfolio-cards-order' });
      }
    }
  },
});
