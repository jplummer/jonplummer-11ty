/**
 * The header nav link a page belongs under, or '' for a page outside the nav.
 *
 * Posts and the blog's older pages belong to home, and everything under
 * /portfolio/ (lists, case studies, and lists' copies of them) to the
 * portfolio. The red block in the header marks the result.
 *
 * @param {string} [url]
 * @returns {'/'|'/about/'|'/portfolio/'|'/hire/'|''}
 */
function navSection(url) {
  const path = url == null ? '' : String(url);
  if (path === '/' || /^\/page\/\d+\/$/.test(path) || /^\/\d{4}\/\d{2}\/\d{2}\//.test(path)) {
    return '/';
  }
  if (path.startsWith('/portfolio/')) {
    return '/portfolio/';
  }
  return path === '/about/' || path === '/hire/' ? path : '';
}

module.exports = { navSection };
