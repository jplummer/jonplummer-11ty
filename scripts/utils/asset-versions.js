/**
 * Content hashes on stylesheet and script URLs: /assets/css/x.css?v=1a2b3c4d.
 *
 * .htaccess lets browsers keep CSS and JS for a month. With a fixed URL, a
 * returning visitor gets new HTML with the old stylesheet. With the hash, the
 * URL changes exactly when the file does.
 *
 * Runs on the built site (eleventy/config/events.js), not in templates, so it
 * also covers generated markup (/color/, /type/) and generated scripts
 * (404-index.js), and hashes the bytes that ship.
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// A <link href> or <script src> to our own CSS or JS: everything before the
// path, the path, and the version if it has one.
const ASSET_REF = /(<(?:link|script)\b[^>]*?\s(?:href|src)=")(\/assets\/(?:css|js)\/[\w./-]+\.(?:css|js))(?:\?v=([^"]*))?(?=")/g;

function assetVersion(absPath) {
  return crypto.createHash('sha256').update(fs.readFileSync(absPath)).digest('hex').slice(0, 8);
}

/** Every versioned or versionable reference in a page */
function findAssetRefs(html) {
  return [...html.matchAll(ASSET_REF)].map(([, , assetPath, version]) => ({ assetPath, version }));
}

/** The page as it would be without versions, so a CSS edit isn't a page edit */
function stripAssetVersions(html) {
  return html.replace(ASSET_REF, '$1$2');
}

/** Stamp every page in a built site. A missing file is left for the test to report. */
function stampAssetVersions(siteDir) {
  const versions = new Map();
  const versionOf = (assetPath) => {
    if (!versions.has(assetPath)) {
      const absPath = path.join(siteDir, assetPath);
      versions.set(assetPath, fs.existsSync(absPath) ? assetVersion(absPath) : null);
    }
    return versions.get(assetPath);
  };

  for (const file of fs.readdirSync(siteDir, { recursive: true })) {
    if (!file.endsWith('.html')) continue;
    const absPath = path.join(siteDir, file);
    const html = fs.readFileSync(absPath, 'utf8');
    const stamped = html.replace(ASSET_REF, (match, before, assetPath) => {
      const version = versionOf(assetPath);
      return version ? `${before}${assetPath}?v=${version}` : match;
    });
    if (stamped !== html) fs.writeFileSync(absPath, stamped);
  }
}

module.exports = { assetVersion, findAssetRefs, stripAssetVersions, stampAssetVersions };
