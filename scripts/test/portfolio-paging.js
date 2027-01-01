#!/usr/bin/env node

/**
 * Checks where the previous and next links on built portfolio pieces go. A piece
 * on /portfolio/ pages through the `main` list in src/_data/portfolios.yaml, in
 * the order the cards show. Any other piece has no previous or next, only a link
 * back to /portfolio/. On every other list, the list's copies page through that
 * list. Needs `_site/`.
 */

const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');
const { addFile, addIssue } = require('../utils/test-results');
const { runTest } = require('../utils/test-runner-helper');
const { loadPortfolios, mainList, portfolioPages, listCopies, pieceUrlInList, knownPieceUrls } = require('../../eleventy/utils/portfolios');

const SITE = path.join(__dirname, '..', '..', '_site');

function expectedLinks(piece, list) {
  const { pieces } = list;
  const index = pieces.indexOf(piece);
  if (index === -1) return ['back /portfolio/'];
  const links = [];
  if (index > 0) links.push(`previous ${pieceUrlInList(pieces[index - 1], list)}`);
  if (index < pieces.length - 1) links.push(`next ${pieceUrlInList(pieces[index + 1], list)}`);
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
    const lists = loadPortfolios();
    const main = mainList(lists);
    const pages = [
      ...[...knownPieceUrls().keys()].filter((url) => url.startsWith('/portfolio/')).map((url) => ({ url, piece: url, list: main })),
      ...portfolioPages(lists, 'build').flatMap((list) => listCopies(list).map((copy) => ({ ...copy, list }))),
    ];

    for (const { url, piece, list } of pages) {
      const htmlPath = path.join(SITE, url, 'index.html');
      // Drafts don't build
      if (!fs.existsSync(htmlPath)) continue;
      const file = addFile(result, htmlPath, url);
      const expected = expectedLinks(piece, list).join(', ');
      const built = builtLinks(fs.readFileSync(htmlPath, 'utf8')).join(', ');
      if (built !== expected) {
        addIssue(file, { type: 'portfolio-paging', message: `expected "${expected}", found "${built}"`, ruleId: 'portfolio-paging-order' });
      }
    }
  },
});
