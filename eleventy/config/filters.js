/**
 * Eleventy configuration: Filter registration
 * 
 * Called from `.eleventy.js` during Eleventy initialization (after markdown renderer is created).
 * Registers all custom filters available in Nunjucks templates, including date formatting,
 * markdown processing, and data manipulation filters.
 */

const { normalizeDate, formatPostDate, formatPostDateAttr } = require("../utils/date-utils");
const { newestLinks } = require("../utils/merge-posts-links");
const { pieceUrlInList, linkToCopies } = require("../utils/portfolios");
const { rewriteRuleFor } = require("../../scripts/utils/shortlinks");
const { pickTaglineForUrl, getGitHeadSha } = require("../utils/tagline-for-url");
const { navSection } = require('../utils/nav-section');
const siteData = require("../../src/_data/site.js")();

/**
 * Registers all Eleventy filters.
 * 
 * @param {object} eleventyConfig - Eleventy configuration object
 * @param {object} md - Markdown renderer instance
 */
function configureFilters(eleventyConfig, md) {
  // Add custom Nunjucks filter: limit
  eleventyConfig.addFilter("limit", function (array, limit) {
    if (!Array.isArray(array)) return array;
    return array.slice(0, limit);
  });

  // add postDate filter (always America/Los_Angeles — matches permalinks)
  eleventyConfig.addFilter("postDate", formatPostDate);
  eleventyConfig.addFilter("postDateAttr", formatPostDateAttr);

  // Override dateToRfc3339 as a plugin to ensure it runs AFTER the RSS plugin registers its filter
  // Plugins run in a second configuration stage, so we must use a plugin wrapper to override
  // the RSS plugin's filter. This handles DateTime objects from our custom date parsing.
  eleventyConfig.addPlugin(function(eleventyConfig) {
    eleventyConfig.addNunjucksFilter("dateToRfc3339", (dateObj) => {
      const date = normalizeDate(dateObj);
      if (!date || isNaN(date.getTime())) {
        return '';
      }
      // Format as RFC3339 (ISO 8601) - toISOString() produces RFC3339 format
      return date.toISOString();
    });
  });

  // Block markdown (for data-driven bodies, e.g. collected wisdom)
  eleventyConfig.addFilter("markdown", function (content) {
    if (!content) return "";
    return md.render(String(content));
  });

  // Inline markdown with typographer rules: smart quotes and dashes, plus links
  // and emphasis, but no block elements like <p>. Pipe through striptags where
  // the context needs plain text (titles), or safe where markup is wanted.
  eleventyConfig.addFilter("smartquotes", function (content) {
    if (!content) return content;
    return md.renderInline(String(content));
  });

  // Items from a collection in the order of a list of URLs (portfolio lists in
  // src/_data/portfolios.yaml). A URL with no page fails the build, so a typo
  // can't drop a card silently; `pnpm run test portfolios` catches it earlier.
  eleventyConfig.addFilter("itemsByUrl", function (collection, urls) {
    const byUrl = new Map(collection.map((item) => [item.url, item]));
    return (urls || []).map((url) => {
      const item = byUrl.get(url);
      if (!item) throw new Error(`itemsByUrl: no page at ${url}`);
      return item;
    });
  });

  // Portfolio lists other than main have their own copies of pieces: the copy's URL
  // for one piece, and the same swap for every link in a piece's HTML
  eleventyConfig.addFilter("pieceUrlInList", pieceUrlInList);
  eleventyConfig.addFilter("linkToCopies", linkToCopies);

  // One short link's Apache rule for .htaccess.njk; use with | safe
  eleventyConfig.addFilter("shortlinkRewriteRule", rewriteRuleFor);

  // The newest links for links-feed.xml, cut off at feedLimits.links
  eleventyConfig.addFilter("newestLinks", newestLinks);

  // Lockup tagline: deterministic per page.url; home salted with git HEAD
  const taglineSalt = getGitHeadSha();
  eleventyConfig.addFilter("taglineForPage", (pageUrl) =>
    pickTaglineForUrl(siteData.taglines, pageUrl, taglineSalt)
  );

  // The header link a page belongs under ('' when it's outside the nav)
  eleventyConfig.addFilter("navSection", navSection);
}

module.exports = configureFilters;

