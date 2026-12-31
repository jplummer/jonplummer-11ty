#!/usr/bin/env node

/**
 * Unit tests for checkSiteDirectory() in scripts/utils/test-helpers.js: tests
 * that read _site/ stop with one line when it is missing or was written by the
 * dev server, and run as usual on a production build. Uses scratch folders,
 * never the real _site/.
 */

const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const INTERNAL_LINKS = path.join(__dirname, 'internal-links.js');
const DEV_IMAGE = '<img src="/.11ty/image/?src=src%2Fassets%2Fimages%2Fa.png&amp;width=640&amp;format=webp&amp;via=transform" alt="">';

/** Runs the internal-links test in a scratch folder whose _site/ holds these files. */
function runOn(t, files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'site-directory-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const [name, content] of Object.entries(files)) {
    const file = path.join(root, '_site', name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  }
  const env = { ...process.env };
  delete env.TEST_RUNNER;
  return spawnSync(process.execPath, [INTERNAL_LINKS], { cwd: root, env, encoding: 'utf8' });
}

test('dev-server output stops the test with the command to run, and no list of broken links', (t) => {
  const result = runOn(t, {
    'index.html': '<p>No images here.</p>',
    'portfolio/a/index.html': `<p>${DEV_IMAGE}</p>`
  });
  assert.strictEqual(result.status, 1);
  assert.match(result.stdout, /dev-server output/);
  assert.match(result.stdout, /pnpm run build/);
  assert.doesNotMatch(result.stdout, /Internal link not found/);
});

test('a production build runs as usual', (t) => {
  const result = runOn(t, {
    'index.html': '<img src="/img/a.webp" alt="">',
    'img/a.webp': ''
  });
  assert.strictEqual(result.status, 0, result.stdout + result.stderr);
});

test('a page that only writes about the dev-server URL is not mistaken for dev output', (t) => {
  const result = runOn(t, {
    'index.html': '<p>The dev server uses <code>&lt;img src=&quot;/.11ty/image/?src=a.png&quot;&gt;</code>, or /.11ty/image/?src=a.png.</p>'
  });
  assert.strictEqual(result.status, 0, result.stdout + result.stderr);
});

test('a missing _site/ says to build', (t) => {
  const result = runOn(t, {});
  assert.strictEqual(result.status, 1);
  assert.match(result.stdout, /not found/);
  assert.match(result.stdout, /pnpm run build/);
});

// These two are about internal-links.js itself, and live here because runOn() does.
const ABOUT = { 'about/index.html': '<h2 id="recommendations">Recommendations</h2>' };

test('internal-links accepts a link to an anchor on another page', (t) => {
  const result = runOn(t, { ...ABOUT, 'index.html': '<a href="/about/#recommendations">More</a>' });
  assert.strictEqual(result.status, 0, result.stdout + result.stderr);
});

test('internal-links reports an anchor the other page does not have', (t) => {
  const result = runOn(t, { ...ABOUT, 'index.html': '<a href="/about/#recomendations">More</a>' });
  assert.strictEqual(result.status, 1);
  assert.match(result.stdout, /Anchor link not found: \/about\/#recomendations/);
});
