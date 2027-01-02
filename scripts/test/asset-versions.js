#!/usr/bin/env node

/**
 * Every stylesheet and script link in the built site carries the current hash
 * of the file it points at. Browsers keep these files for a month, so a link
 * with no hash, or an old one, can pair a new page with an old stylesheet.
 */

const fs = require('fs');
const path = require('path');
const { addFile, addIssue } = require('../utils/test-results');
const { runTest } = require('../utils/test-runner-helper');
const { assetVersion, findAssetRefs } = require('../utils/asset-versions');

const SITE = path.join(__dirname, '..', '..', '_site');

function validate(result) {
  const versions = new Map();

  for (const relativePath of fs.readdirSync(SITE, { recursive: true }).sort()) {
    if (!relativePath.endsWith('.html')) continue;
    const fullPath = path.join(SITE, relativePath);
    const refs = findAssetRefs(fs.readFileSync(fullPath, 'utf8'));
    if (refs.length === 0) continue;

    const file = addFile(result, fullPath, relativePath);
    for (const { assetPath, version } of refs) {
      if (!versions.has(assetPath)) {
        const absPath = path.join(SITE, assetPath);
        versions.set(assetPath, fs.existsSync(absPath) ? assetVersion(absPath) : null);
      }
      const expected = versions.get(assetPath);
      if (version && version === expected) continue;
      addIssue(file, {
        type: 'asset-versions',
        ruleId: 'current-asset-version',
        message: expected
          ? `${assetPath} has ${version ? `?v=${version}` : 'no version'}, expected ?v=${expected}`
          : `${assetPath} isn't in _site/`,
      });
    }
  }
}

runTest({
  testType: 'asset-versions',
  testName: 'Asset versions',
  requiresSite: true,
  validateFn: validate,
});
