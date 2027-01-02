/**
 * Does a file differ from the last commit? True for a file git has never seen.
 *
 * Deploy asks this about CHANGELOG.md. Comparing the file before and after
 * regenerating it isn't enough: a dry run regenerates it too, so the next real
 * deploy saw no change and left it uncommitted (2027-01-01).
 */

const { execFileSync } = require('child_process');

function hasUncommittedChanges(file, cwd = process.cwd()) {
  return execFileSync('git', ['status', '--porcelain', '--', file], { cwd, encoding: 'utf8' }).trim() !== '';
}

module.exports = { hasUncommittedChanges };
