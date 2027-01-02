#!/usr/bin/env node

/**
 * No page tagged `page` draws the end token both inside an article and again
 * under everything.
 *
 * jonplummer.css draws the token on article sections and on the `main` of
 * these pages. A page that has both needs main's switched off, and /wisdom/
 * showed two at its foot until 2027-01-01.
 *
 * Reads the "End-of-post token" rules from the stylesheet and runs their
 * selectors against the built pages. The `content: none` rule has to follow
 * the rule that draws, at equal or higher specificity; this doesn't check that.
 */

const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');
const { addFile, addIssue } = require('../utils/test-results');
const { runTest } = require('../utils/test-runner-helper');

const ROOT = path.join(__dirname, '..', '..');
const SITE = path.join(ROOT, '_site');
const CSS = path.join(ROOT, 'src', 'assets', 'css', 'jonplummer.css');

/** The selectors that draw the token and the ones that remove it, without ::after */
function tokenSelectors() {
  const css = fs.readFileSync(CSS, 'utf8');
  const start = css.indexOf('/* End-of-post token */');
  const rules = [...css.slice(start).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  const [draws, removes] = rules;
  if (start < 0 || !/content:\s*""/.test(draws?.[2]) || !/content:\s*none/.test(removes?.[2])) {
    throw new Error('jonplummer.css: expected a drawing rule, then a `content: none` rule, under "End-of-post token"');
  }
  return [draws, removes].map((rule) => rule[1].replace(/::after/g, '').trim());
}

function validate(result) {
  const [draws, removes] = tokenSelectors();

  for (const relativePath of fs.readdirSync(SITE, { recursive: true }).sort()) {
    if (!relativePath.endsWith('.html')) continue;
    const fullPath = path.join(SITE, relativePath);
    const html = fs.readFileSync(fullPath, 'utf8');
    // Cheap filter first: most of the site is posts, and parsing them is slow.
    if (!/<main[^>]*data-tags="[^"]*\bpage\b/.test(html)) continue;

    const $ = cheerio.load(html);
    const file = addFile(result, fullPath, relativePath);
    const tokens = $(draws).not(removes);
    // The /color/ and /type/ labs hold previews of whole pages, tokens included.
    const inArticles = tokens.filter('main > article > section, main > section > article > section').length;
    if (tokens.is('main') && inArticles > 0) {
      addIssue(file, {
        type: 'end-token',
        ruleId: 'one-end-token',
        message: `main draws an end token below ${inArticles} already drawn in articles`,
      });
    }
  }
}

runTest({
  testType: 'end-token',
  testName: 'End token',
  requiresSite: true,
  validateFn: validate,
});
