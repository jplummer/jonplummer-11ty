#!/usr/bin/env node

/**
 * Unit tests for what cspell.json checks. Text a reader sees or hears is
 * checked: prose, link text, front matter titles and descriptions, image alt text.
 * Text only a machine reads isn't: ids, classes, paths, filenames, and
 * @owner/package names.
 */

const { test } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..', '..');

/** The words cspell flags in this markdown, using the site's own config. */
function flagged(markdown) {
  const result = spawnSync(
    path.join(ROOT, 'node_modules', '.bin', 'cspell'),
    ['--config', 'cspell.json', '--language-id', 'markdown', '--words-only', '--no-progress', '--no-summary', 'stdin'],
    { cwd: ROOT, input: markdown, encoding: 'utf8' }
  );
  assert.ok(result.status === 0 || result.stdout, result.stderr);
  return result.stdout.split('\n').filter(Boolean).sort();
}

test('text a reader sees or hears is checked', () => {
  const words = flagged(`---
title: "Aaqtitle"
description: 'Aaqdescription'
computedTitle: Aaqcomputed
---
Aaqprose, ![Aaqalt](/a.png), and [Aaqlinktext](/a/)

<img src="/a.png" alt="Aaqhtmlalt">
<a href="/a/" title="Aaqhtmltitle">link</a> <button aria-label="Aaqlabel">x</button>
`);
  assert.deepStrictEqual(words, [
    'Aaqalt', 'Aaqcomputed', 'Aaqdescription', 'Aaqhtmlalt', 'Aaqhtmltitle', 'Aaqlabel', 'Aaqlinktext', 'Aaqprose', 'Aaqtitle',
  ]);
});

test('ids, classes, paths, and filenames are not', () => {
  const words = flagged(`---
title: "A page"
slug: aaqslug
ogImage: "/assets/images/aaqcard.png"
coverPosition: "aaqposition"
portfolioPost: /portfolio/aaqpiece/
---
<article id="aaqid" class="aaqclass" data-aaqname="aaqdata">
<img src="/images/aaq_file.png" alt="" style="aaqstyle: 1">
<a href='/aaqpath/'>link</a>
</article>

**[@aaqowner/aaq-package](https://example.com)** ![A picture](/images/aaq_file.png) and [a link](/aaqpath/), in aaq_config.json
`);
  assert.deepStrictEqual(words, []);
});

test('a name needs its capital', () => {
  assert.deepStrictEqual(flagged('Roger Beaty, on beaty. In October, or october.\n'), ['beaty', 'october']);
});
