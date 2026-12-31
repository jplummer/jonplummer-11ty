/**
 * Finds images whose alt text is a filename, or a placeholder nobody replaced.
 *
 * The PDF converters used to write `product-trio page 1` as the alt text of
 * every page, and 278 of them were published before anyone noticed (2026-12-31).
 * They now write altPlaceholder(), which `test markdown` rejects.
 */

const IMAGE = /!\[([^\]]*\]?)\]\([^)]+\)|<img\b[^>]*?\balt="([^"]*)"[^>]*>/g;
const CODE = /^```[\s\S]*?^```|`[^`\n]+`/gm;

const PLACEHOLDERS = [
  /^\[Describe page \d+\]$/, // altPlaceholder()
  /^\S*[-_]\S* page \d+$/i, // product-trio page 1
  /^\S+\.(?:png|jpe?g|gif|webp|avif|svg)$/i, // IMG_1234.jpg
  /^\w+(?:[-_]\w+){2,}$/, // wemo-nest-device-list, old_call_review
];

/**
 * What a converter writes as a page's alt text until a person describes it.
 * @param {number} pageNum
 * @returns {string}
 */
function altPlaceholder(pageNum) {
  return `[Describe page ${pageNum}]`;
}

/**
 * @param {string} markdown
 * @returns {{ alt: string, line: number }[]} Images that need real alt text
 */
function findPlaceholderAlts(markdown) {
  // Blank out code, keeping its line breaks so line numbers hold.
  const text = markdown.replace(CODE, (code) => code.replace(/[^\n]/g, ' '));
  return [...text.matchAll(IMAGE)]
    .map((match) => ({
      alt: match[1] ?? match[2],
      line: text.slice(0, match.index).split('\n').length,
    }))
    .filter(({ alt }) => PLACEHOLDERS.some((pattern) => pattern.test(alt)));
}

module.exports = { altPlaceholder, findPlaceholderAlts };
