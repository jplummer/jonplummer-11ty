#!/usr/bin/env node

/**
 * Checks where the previous and next links on built portfolio pieces go. A piece
 * on /portfolio/ pages through the `main` list in src/_data/portfolios.yaml, in
 * the order the cards show. Any other piece has no previous or next, only a link
 * back to /portfolio/. Needs `_site/`.
 */

const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');
const { addFile, addIssue } = require('../utils/test-results');
const { runTest } = require('../utils/test-runner-helper');
const { loadPortfolios, mainList, knownPieceUrls } = require('../../eleventy/utils/portfolios');

const SITE = path.join(__dirname, '..', '..', '_site');

function expectedLinks(url, mainPieces) {
  const index = mainPieces.indexOf(url);
  if (index === -1) return ['back /portfolio/'];
  const links = [];
  if (index > 0) links.push(`previous ${mainPieces[index - 1]}`);
  if (index < mainPieces.length - 1) links.push(`next ${mainPieces[index + 1]}`);
  return links;
}

function builtLinks(html) {
  const $ = cheerio.load(html);
  return $('nav.post-navigation a')
    .map((_, link) => `${$(link).text().trim().split(/\s/)[0].toLowerCase()} ${$(link).attr('href')}`)
    .get();
}

runTest({
  testType: 'portfolio-paging',
  testName: 'Portfolio paging',
  requiresSite: true,
  validateFn: (result) => {
    const mainPieces = mainList(loadPortfolios()).pieces;

    for (const url of knownPieceUrls().keys()) {
      if (!url.startsWith('/portfolio/')) continue;
      const htmlPath = path.join(SITE, url, 'index.html');
      // Drafts don't build
      if (!fs.existsSync(htmlPath)) continue;
      const file = addFile(result, htmlPath, url);
      const expected = expectedLinks(url, mainPieces).join(', ');
      const built = builtLinks(fs.readFileSync(htmlPath, 'utf8')).join(', ');
      if (built !== expected) {
        addIssue(file, { type: 'portfolio-paging', message: `expected "${expected}", found "${built}"`, ruleId: 'portfolio-paging-order' });
      }
    }
  },
});
