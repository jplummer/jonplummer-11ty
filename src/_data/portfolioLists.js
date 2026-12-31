const { loadPortfolios, portfolioPages, mainList, listPieces } = require('../../eleventy/utils/portfolios');

/**
 * Global `portfolioLists` from portfolios.yaml:
 *   main  – the /portfolio/ list, rendered by src/portfolio.njk
 *   lists – every other list that builds this run, paginated by src/portfolio-list.njk
 *           (drafts build only under `pnpm run dev`)
 *   piecesById – every list's piece URLs, any status, for /portfolio/all/
 * The raw file is also global data as `portfolios` (all lists, any status).
 */
module.exports = () => {
  const lists = loadPortfolios();
  const piecesById = Object.fromEntries(Object.entries(lists).map(([id, list]) => [id, listPieces(list)]));
  return { main: mainList(lists), lists: portfolioPages(lists), piecesById };
};
