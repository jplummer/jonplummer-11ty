/**
 * Keeps `pnpm run dev` and `pnpm run deploy` from sharing _site/.
 *
 * The dev server rewrites _site/ on every save, with drafts, held posts, and
 * image URLs only it can answer, and deletes _site/assets/ when it starts.
 * Deploy uploads _site/ with rsync --delete, so any of that would go live.
 *
 * Kept out of deploy.js so `pnpm run test deploy-guards` can run it: deploy.js
 * deploys when loaded.
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { isDevServerOutput } = require('./test-helpers');

// Node running Eleventy with --serve or --watch. Starting at the node binary
// leaves out the pnpm and shell processes that launched it, and any command
// that only mentions these words.
const DEV_SERVER_COMMAND = /^\s*(\d+)\s+(?:\S*\/)?node\s.*eleventy.*\s--(?:serve|watch)\b/;

/**
 * The folder a process runs in, or null if it can't be read.
 * @param {number} pid
 * @returns {string|null}
 */
function getWorkingDirectory(pid) {
  try {
    const output = execFileSync('lsof', ['-a', '-p', String(pid), '-d', 'cwd', '-Fn'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    const line = output.split('\n').find((entry) => entry.startsWith('n'));
    return line ? line.slice(1) : null;
  } catch {
    return null;
  }
}

/**
 * Process ids of dev servers running in this project. One whose folder can't be
 * read counts as this project's: a needless stop is cheaper than a bad deploy.
 * @param {string} root - Project folder
 * @returns {number[]}
 */
function findDevServers(root) {
  const projectRoot = fs.realpathSync(root);
  const processes = execFileSync('ps', ['-axww', '-o', 'pid=,command='], {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
  return processes
    .split('\n')
    .map((line) => line.match(DEV_SERVER_COMMAND))
    .filter(Boolean)
    .map((match) => Number(match[1]))
    .filter((pid) => {
      const directory = getWorkingDirectory(pid);
      return directory === null || directory === projectRoot;
    });
}

/**
 * Why _site/ must not be uploaded now, or null if it can be. Looks for a running
 * dev server last, so the gap between that look and the upload is short.
 * @param {string} siteDir - Site directory path
 * @param {string} root - Project folder
 * @returns {string|null}
 */
function whyNotUploadable(siteDir, root) {
  if (!fs.existsSync(path.join(siteDir, 'assets'))) return '_site/assets/ is missing';
  if (isDevServerOutput(siteDir)) return '_site/ holds dev-server output';
  const pids = findDevServers(root);
  if (pids.length) return `"pnpm run dev" is running (process ${pids.join(', ')})`;
  return null;
}

module.exports = { findDevServers, whyNotUploadable };
