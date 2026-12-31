#!/usr/bin/env node

/**
 * Unit tests for scripts/utils/placeholder-alt.js, which finds images whose alt
 * text is a filename or was never written. The PDF converters use it to write
 * their placeholder, and `test markdown` uses it to refuse one.
 */

const { test } = require('node:test');
const assert = require('node:assert');
const { altPlaceholder, findPlaceholderAlts } = require('../utils/placeholder-alt');

const alts = (markdown) => findPlaceholderAlts(markdown).map(({ alt, line }) => `${line}: ${alt}`);

test('finds filenames used as alt text, in markdown and HTML', () => {
  const markdown = `![product-trio page 1](/a/product-trio-page-1.png)

  <img src="/a/deck-page-12.png" alt="my-deck-2022 page 12">
![IMG_1234.jpg](/a/b.jpg)
![wemo-nest-device-list](/a/c.png)
<img alt="old_call_review" src="/a/d.png">
`;
  assert.deepStrictEqual(alts(markdown), [
    '1: product-trio page 1',
    '3: my-deck-2022 page 12',
    '4: IMG_1234.jpg',
    '5: wemo-nest-device-list',
    '6: old_call_review',
  ]);
});

test("finds the converters' own placeholder", () => {
  const placeholder = altPlaceholder(3);
  assert.deepStrictEqual(alts(`<img src="/a/x-page-3.png" alt="${placeholder}">`), [`1: ${placeholder}`]);
});

test('leaves real alt text, empty alt text, and code samples alone', () => {
  const markdown = `![All reports](/a/All-Reports.png)
![](/a/decorative.png)
![Velop](/a/velop.png)
![A dual-band router](/a/router.png)
<img src="/a/b.png" alt="">
\`![product-trio page 1](/a/b.png)\`

\`\`\`html
<img src="/a/b.png" alt="product-trio page 1">
\`\`\`
`;
  assert.deepStrictEqual(alts(markdown), []);
});
