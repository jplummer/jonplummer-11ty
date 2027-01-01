/**
 * Portfolio pieces live at /portfolio/<slug>/, from src/portfolio/<slug>.md.
 *
 * They have no dates, in the filename or the front matter: their order comes from
 * src/_data/portfolios.yaml. `pnpm run test frontmatter` checks that. Don't use
 * `page.date` or a collection's default order for pieces, because Eleventy falls
 * back to the file's creation date.
 */
module.exports = {
  permalink: (data) => `/portfolio/${data.page.fileSlug}/`,
};
