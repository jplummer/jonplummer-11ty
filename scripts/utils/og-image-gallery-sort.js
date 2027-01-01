const fs = require('fs');
const path = require('path');
const { findMarkdownFiles, findFilesByExtension } = require('./file-utils');
const { parseFrontMatter } = require('./frontmatter-utils');
const { ogCardKind } = require('./og-card');
const { generateOgImageFilename } = require('./og-image-filename');
const { publishState } = require('../../eleventy/utils/publish-state');

/** Same discovery set as `generateOgImages()` (posts + root md + njk, no drafts or held posts). */
function listOgImageSourceFiles() {
  const srcDir = path.join(process.cwd(), 'src');
  const postsDir = path.join(srcDir, 'posts');

  const allPostFiles = findMarkdownFiles(postsDir);
  const postFiles = allPostFiles.filter((f) => {
    const content = fs.readFileSync(f, 'utf8');
    const { frontMatter } = parseFrontMatter(content);
    return publishState(frontMatter || {}).state === 'live';
  });

  const allRootFiles = findMarkdownFiles(srcDir).filter(
    (f) =>
      !f.startsWith(postsDir + path.sep) &&
      !f.includes('_includes') &&
      !f.includes('_data') &&
      !f.includes('assets')
  );
  const rootFiles = allRootFiles.filter((f) => {
    const content = fs.readFileSync(f, 'utf8');
    const { frontMatter } = parseFrontMatter(content);
    return publishState(frontMatter || {}).state === 'live';
  });

  const allNjkFiles = findFilesByExtension(srcDir, ['.njk']).filter(
    (f) =>
      !f.startsWith(postsDir + path.sep) &&
      !f.includes('_includes') &&
      !f.includes('_data') &&
      !f.includes('assets')
  );
  const njkFiles = allNjkFiles.filter((f) => {
    const content = fs.readFileSync(f, 'utf8');
    const { frontMatter } = parseFrontMatter(content);
    return publishState(frontMatter || {}).state === 'live';
  });

  return [...postFiles, ...rootFiles, ...njkFiles];
}

/** Same eligibility as `processFile` (scripts/utils/og-card.js). */
function includeSourceForOgMap(filePath, frontMatter) {
  return ogCardKind(frontMatter) !== null;
}

function publicationSortMs(frontMatter, filePath) {
  // Portfolio pieces have no date. They go last, and ogImages.js puts ties in name order.
  if (ogCardKind(frontMatter) === 'portfolio') return 0;
  if (frontMatter.date) {
    const t = new Date(frontMatter.date).getTime();
    if (!Number.isNaN(t)) return t;
  }
  try {
    return fs.statSync(filePath).mtimeMs;
  } catch {
    return 0;
  }
}

/**
 * Maps each expected PNG basename to a sort timestamp (newest-first ordering on `/ogimages/`).
 * Uses `date` from front matter when present; otherwise source file `mtime`. Portfolio
 * pieces have no date and go last, in name order.
 */
function buildFilenameToPublicationSortMs() {
  const map = new Map();
  for (const file of listOgImageSourceFiles()) {
    let content;
    try {
      content = fs.readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    const { frontMatter } = parseFrontMatter(content);
    if (!includeSourceForOgMap(file, frontMatter)) continue;

    const ms = publicationSortMs(frontMatter, file);
    const primaryName = generateOgImageFilename(frontMatter, file);
    const prev = map.get(primaryName);
    if (prev === undefined || ms > prev) map.set(primaryName, ms);

    if (frontMatter.ogImage && frontMatter.ogImage !== 'auto') {
      const base = path.basename(frontMatter.ogImage);
      if (base.endsWith('.png')) {
        const p = map.get(base);
        if (p === undefined || ms > p) map.set(base, ms);
      }
    }
  }
  return map;
}

/** Parse post-style `YYYY-MM-DD-slug.png` date when the map has no entry. */
function sortMsFromPostStyleFilename(filename) {
  const m = filename.match(/^(\d{4}-\d{2}-\d{2})-.+\.png$/);
  if (!m) return null;
  const t = Date.parse(`${m[1]}T12:00:00`);
  return Number.isNaN(t) ? null : t;
}

/**
 * @param {string} filename PNG basename
 * @param {Map<string, number>} filenameToMs from `buildFilenameToPublicationSortMs()`
 * @param {string} pngFullPath path to PNG on disk (mtime fallback)
 */
function resolvePngSortMs(filename, filenameToMs, pngFullPath) {
  if (filenameToMs.has(filename)) return filenameToMs.get(filename);
  const parsed = sortMsFromPostStyleFilename(filename);
  if (parsed !== null) return parsed;
  try {
    return fs.statSync(pngFullPath).mtimeMs;
  } catch {
    return 0;
  }
}

module.exports = {
  listOgImageSourceFiles,
  buildFilenameToPublicationSortMs,
  resolvePngSortMs
};
