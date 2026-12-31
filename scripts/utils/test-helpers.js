#!/usr/bin/env node

/**
 * Test Helpers
 * 
 * Common file operations and test infrastructure utilities.
 * 
 * This file consolidates functionality from:
 * - test-base.js: File operations for tests
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { findHtmlFiles, findMarkdownFiles } = require('./file-utils');

/**
 * Get file paths changed since HEAD (added, copied, modified, renamed).
 * Used by tests that support --changed to limit scope.
 * @returns {string[]} Relative paths from repo root (no filtering).
 */
function getChangedFilesSinceHead() {
  try {
    const output = execSync('git diff --name-only --diff-filter=ACMR HEAD', {
      encoding: 'utf8',
      cwd: process.cwd()
    });
    return output.trim().split('\n').filter(line => line.trim());
  } catch (error) {
    return [];
  }
}

// An image tag as the dev server writes it. Matching the attribute, not the bare
// URL, leaves alone a page that only writes about /.11ty/image/.
const DEV_SERVER_IMAGE = /\ssrc(?:set)?="\/\.11ty\/image\/\?/;

/**
 * True when the dev server (`pnpm run dev`) wrote this site. It points images at
 * /.11ty/image/ and copies no assets, so checks on its output fail for no reason.
 * @param {string} siteDir - Site directory path
 * @returns {boolean} True if any page has a dev-server image
 */
function isDevServerOutput(siteDir) {
  return findHtmlFiles(siteDir).some((file) => DEV_SERVER_IMAGE.test(readFile(file)));
}

/**
 * Check that _site exists and holds a production build. Exits if not.
 * @param {string} siteDir - Site directory path (default: './_site')
 * @returns {boolean} True if the directory is fit to test
 */
function checkSiteDirectory(siteDir = './_site') {
  if (!fs.existsSync(siteDir)) {
    console.log('❌ _site directory not found. Run "pnpm run build" first.');
    process.exit(1);
  }
  if (isDevServerOutput(siteDir)) {
    console.log('❌ _site/ is dev-server output. Stop "pnpm run dev" if it is running, then run "pnpm run build" first.');
    process.exit(1);
  }
  return true;
}

/**
 * Get all HTML files from site directory
 * @param {string} siteDir - Site directory path (default: './_site')
 * @returns {Array} Array of HTML file paths
 */
function getHtmlFiles(siteDir = './_site') {
  checkSiteDirectory(siteDir);
  return findHtmlFiles(siteDir);
}

/**
 * Get all markdown files from directory
 * @param {string} dir - Directory path
 * @returns {Array} Array of markdown file paths
 */
function getMarkdownFiles(dir) {
  if (!fs.existsSync(dir)) {
    return [];
  }
  return findMarkdownFiles(dir);
}

/**
 * Get relative path from site root
 * @param {string} filePath - Full file path
 * @param {string} siteRoot - Site root directory (default: './_site')
 * @returns {string} Relative path
 */
function getRelativePath(filePath, siteRoot = './_site') {
  return path.relative(siteRoot, filePath);
}

/**
 * Read file content
 * @param {string} filePath - File path
 * @returns {string} File content
 */
function readFile(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

module.exports = {
  isDevServerOutput,
  checkSiteDirectory,
  getChangedFilesSinceHead,
  getHtmlFiles,
  getMarkdownFiles,
  getRelativePath,
  readFile
};

