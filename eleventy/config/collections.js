const { loadPortfolios, portfolioPages, listCopies } = require("../utils/portfolios");

function configureCollections(eleventyConfig) {
  // A copy of each portfolio piece for every list but `main`, so a visitor stays
  // in the list they were sent. Each is { url, piece, list, item }, where `item` is
  // the original piece. Built by src/portfolio-copies.njk.
  eleventyConfig.addCollection("portfolioCopies", (collectionApi) => {
    const byUrl = new Map(collectionApi.getAll().map((item) => [item.url, item]));
    return portfolioPages(loadPortfolios()).flatMap((list) =>
      listCopies(list).map((copy) => {
        const item = byUrl.get(copy.piece);
        if (!item) throw new Error(`portfolioCopies: no page at ${copy.piece}`);
        return { ...copy, list, item };
      })
    );
  });
}

module.exports = configureCollections;
