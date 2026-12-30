#!/usr/bin/env node

/**
 * Verifies deploy-critical static assets exist in _site/ after build.
 * Fonts, CSS, and head links must be present for production typography and CSP.
 * Every file and folder must also be world-readable: Eleventy's copy and rsync
 * both keep the source file's mode, and the web server answers 403 for the rest.
 */

const fs = require('fs');
const path = require('path');
const { addFile, addIssue } = require('../utils/test-results');
const { runTest } = require('../utils/test-runner-helper');

const SITE_DIR = path.join(process.cwd(), '_site');

const REQUIRED_FILES = [
  'assets/css/jonplummer.css',
  'assets/fonts/lab/libre-franklin-latin-wght-normal.woff2',
  'assets/fonts/lab/big-shoulders-latin-wght-normal.woff2'
];

// _site-relative paths the web server couldn't serve: files need r--, folders r-x
function findUnreadable(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    if (entry.isSymbolicLink()) return [];
    const full = path.join(dir, entry.name);
    const needed = entry.isDirectory() ? 0o055 : 0o044;
    const unreadable = (fs.statSync(full).mode & needed) !== needed ? [path.relative(SITE_DIR, full)] : [];
    return entry.isDirectory() ? unreadable.concat(findUnreadable(full)) : unreadable;
  });
}

async function validate(result) {
  const fileObj = addFile(result, '_site/ (deploy assets)');

  if (!fs.existsSync(SITE_DIR)) {
    addIssue(fileObj, {
      severity: 'error',
      type: 'deploy-assets',
      message: '_site/ not found — run pnpm run build first'
    });
    return;
  }

  for (const rel of REQUIRED_FILES) {
    const full = path.join(SITE_DIR, rel);
    if (!fs.existsSync(full)) {
      addIssue(fileObj, {
        severity: 'error',
        type: 'deploy-assets',
        message: `Missing deploy asset: ${rel}`
      });
    } else if (fs.statSync(full).size === 0) {
      addIssue(fileObj, {
        severity: 'error',
        type: 'deploy-assets',
        message: `Empty deploy asset: ${rel}`
      });
    }
  }

  for (const rel of findUnreadable(SITE_DIR)) {
    const source = path.join('src', rel);
    const target = fs.existsSync(source) ? source : path.join('_site', rel);
    const mode = fs.statSync(path.join(SITE_DIR, rel)).isDirectory() ? '755' : '644';
    addIssue(fileObj, {
      severity: 'error',
      type: 'deploy-assets',
      message: `Not world-readable, so it would 403 when live: ${rel} (fix: chmod ${mode} "${target}", then rebuild)`
    });
  }

  const jonplummerCss = path.join(SITE_DIR, 'assets/css/jonplummer.css');
  if (fs.existsSync(jonplummerCss)) {
    const css = fs.readFileSync(jonplummerCss, 'utf8');
    if (!css.includes('@font-face') || !css.includes('"Libre Franklin"')) {
      addIssue(fileObj, {
        severity: 'error',
        type: 'deploy-assets',
        message: 'jonplummer.css missing @font-face for Libre Franklin'
      });
    }
  }

  const indexHtml = path.join(SITE_DIR, 'index.html');
  if (fs.existsSync(indexHtml)) {
    const html = fs.readFileSync(indexHtml, 'utf8');
    if (html.includes('assets/css/fonts.css')) {
      addIssue(fileObj, {
        severity: 'error',
        type: 'deploy-assets',
        message: 'index.html should not link fonts.css (fonts live in jonplummer.css)'
      });
    }
    if (!html.includes('assets/css/jonplummer.css')) {
      addIssue(fileObj, {
        severity: 'error',
        type: 'deploy-assets',
        message: 'index.html missing link to assets/css/jonplummer.css'
      });
    }
    if (!html.includes('libre-franklin-latin-wght-normal.woff2')) {
      addIssue(fileObj, {
        severity: 'error',
        type: 'deploy-assets',
        message: 'index.html missing preload for Libre Franklin WOFF2'
      });
    }
    if (!html.includes('big-shoulders-latin-wght-normal.woff2')) {
      addIssue(fileObj, {
        severity: 'error',
        type: 'deploy-assets',
        message: 'index.html missing preload for Big Shoulders WOFF2'
      });
    }
  }

}

runTest({
  testType: 'deploy-assets',
  testName: 'Deploy Assets',
  requiresSite: true,
  validateFn: validate
});
