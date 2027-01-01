# Authoring

## Link Capture

For capturing links to `links.yaml`, see [NotePlan Link Import](noteplan-import.md).

**Quick workflow:**
1. Capture links in NotePlan (from any device)
2. Run `pnpm run deploy` - links are automatically imported, formatted, and validated
3. Or run `pnpm run import-links` manually to preview locally first

Imported links appear on the homepage (merged with posts by date, same ordering as page 1 of the index) and in the RSS feed at `/links-feed.xml`, which carries the newest 20. Each feed is kept short so a new subscriber isn't handed a flood of old items: 5 posts, 20 links, and 5 wisdom entries, set in `src/_data/feedLimits.js`.

## Collected wisdom

Short notes live in `src/_data/wisdom-entries.yaml` (same folder as `links.yaml` and the rest of site data). Eleventy also exposes that file under its own global key (from the basename); templates use `wisdom` from `src/_data/wisdom.js`, which reads the YAML and runs `eleventy/utils/wisdom-build.js` for sorted `entries`, `allTags`, and hash slugs when `slug` is omitted. Entries appear on `/wisdom/`, on per-tag pages under `/wisdom/tags/<tag>/`, and in `/wisdom-feed.xml`. Dates are **not** shown on the site; each entry still needs `added: "YYYY-MM-DD"` for ordering and RSS.

**Shape:**

- Root key `entries`: array of objects.
- Each object: `added` (`YYYY-MM-DD` string), `tags` (non-empty array of slug-style strings), `body` (multiline string; use `|` in YAML; markdown allowed).
- `slug` (optional): unique, lowercase `a-z0-9-_`. If omitted, a stable id is derived from the body for fragment links and RSS.
- `draft` (optional): `true` keeps the entry out of the live site and shows it on the dev server. Delete the line to publish.

Run `pnpm run test wisdom` after editing. Unexpected fields are rejected.

## Starting and publishing a post

Start a post with the command, so you never type its date:

```bash
pnpm run new-post "Working title"
```

It writes `src/posts/<year>/<today>-<slug>.md` with the front matter a post needs and `draft: true`, and prints the path. Today is the Pacific calendar day, wherever the machine is. The title can be left out, and it won't write over a file that exists.

Nothing in a draft is a commitment. It shows on the dev server and stays out of the live site, so the title, the slug in the filename, and the date can all change while you write.

To publish, follow the comment the file carries:

1. Set `date` to the publishing day. A day after today holds the post: see below.
2. Rename the file to `YYYY-MM-DD-slug.md`, with the same day and a slug that fits the final title. The filename sets the URL: `/YYYY/MM/DD/slug/`.
3. Write the `description`.
4. Delete the comment and the `draft: true` line.

`pnpm run test frontmatter` fails if the filename day and the `date` differ, and says exactly what to rename or what date to set. It also fails if the `description` is still empty. Once a post is deployed its URL is out in the world: don't rename the file after that. The year folders are only filing; nothing reads them.

### Dating a post ahead

A post whose `date` is after today (Pacific) is held. It shows on the dev server and is left out of the live site, and it goes out on the first build on or after its day. Nothing publishes by itself: a held post needs a `pnpm run deploy` on that day or later. Every build prints a line for it:

```text
⏳ Held until 2026-11-20: My post (src/posts/2026/2026-11-20-my-post.md)
```

Only posts are held. Portfolio pieces, side projects, and pages build whatever their date says.

A held post gets no OG card until its day, as a draft gets none, so its title doesn't show early at `/ogimages/`. The first build on or after its day makes the card.

## Front Matter Variables

### Required

- **`layout`** - Template to use (e.g., `single_post.njk`)
- **`title`** - Page title
- **`date`** - Publication date (posts only). Use quoted date-only, matching the filename day:

  ```yaml
  date: "2025-10-08"
  ```

  Always quote it. Unquoted YAML dates become `Date` objects and can disagree with the URL calendar day. Parsed as America/Los_Angeles midnight. `pnpm run test frontmatter` enforces quoting, and for blog posts (`tags: post`) that the day matches the filename. See [Date and Timezone Handling](date-timezone-handling.md).
- **`tags`** - Array including `post`. Additional tags become `article:tag` meta tags.

### Optional

- **`description`** - Meta description (20-300 chars recommended, warnings only if outside range). Defaults to title if omitted. An empty one (`description: ""`) fails `pnpm run test frontmatter`.
- **`ogImage`** - OG image path. Use `auto` or omit to auto-generate. Format: `/assets/images/og/v2/YYYY-MM-DD-post-slug.png`
- **`leadFigure`** - Essays only. The site path of the figure image in the post body that stands for the post (e.g. `leadFigure: /assets/images/2026/10/three-horizons.svg`). Nothing renders it yet; it's there for later uses such as OG cards or index thumbnails. `pnpm run test frontmatter` checks that the file exists and that the post shows it. Making figures: [lead figure spec](designs/specs/2026-10-29-lead-figure-style-design.md).
- **`coverImage`** - Portfolio grid thumbnail path relative to `src/assets/images/` (e.g. `2026/06/onboarding.png`). Used only by `portfolio_list_item.njk`.
- **`coverPosition`** - Portfolio grid crop focal point. CSS `object-position` syntax: one or two tokens from `center` / `top` / `bottom` / `left` / `right` and percentages (e.g. `center 20%`). Omit for center. Does not affect the detail-page figure.
- **`coverZoom`** - Portfolio grid crop zoom. Unitless number from 1 to 3 (`1` = default cover scale, `1.25` = tighter crop). Omit for 1. Same 16:9 card size; detail page unchanged.
- **`role`**, **`team`**, **`result`**, **`recognition`** - Portfolio pieces only. One line each, shown as a labeled block at the top of the case study (`layouts/portfolio_detail.njk`), above the body. No dates: employment dates have one owner, as with card labels. `result` follows a rule (2026-12-06): a strong, measured result goes in the piece's opening and here; a qualitative one ends the story in the piece and is stated plainly here with the signal behind it (reviews, support calls, ratings); with no result, leave the field off. `recognition` holds awards, with their years, as the canonical awards list in the job-search project states them (2026-12-09); awards aren't results, so they don't go in `result`. Leave any field off rather than padding it; the block shows only the fields a piece has. `pnpm run test frontmatter` rejects empty or multi-line values.
- **`status`** - Side projects only (`src/sides/*.md`). One of exactly five stage words: `In development`, `Paused`, `Ready to deploy`, `Self-hosted`, `Released`. Rendered as a quiet uppercase label on the card and the detail page, so it stays short enough to read as a set. `Ready to deploy` means it's finished and works, but nobody is running it yet, not even you; `Self-hosted` means it runs but you would deploy it yourself; `Released` means you can just go get it. Which app store or which host belongs in the description and the `appStoreUrl` / `githubUrl` links, not in the status. Enforced by `pnpm run test frontmatter`; the list lives in `SIDE_STATUSES` in `scripts/utils/validation-utils.js`.
- **`showUpdated`** - Prose pages only (`layouts/page.njk`). Set to `true` to show the page's `date` as "Updated …" in the left column, instead of typing it in the text.
- **`ownArticles`** - Set to `true` on a page that writes its own `<article>`s and titles, like `src/hire.md`, so `base.njk` doesn't print the title too. `layouts/page.njk` already sets it.
- **`permalink`** - Custom URL structure
- **`eleventyExcludeFromCollections`** - Set to `true` to exclude
- **`noindex`** - Set to `true` to keep a page out of search results. It renders `<meta name="robots" content="noindex">` and leaves the page out of `sitemap.xml`. The page still builds, deploys, and works from every link to it. Used on `/ogimages/`, `/readme/`, and `/changelog/`. Don't also block the page in `robots.txt`: a blocked page can't be crawled, so search engines never see the tag.
- **`draft`** - Set to `true` to mark as draft. Drafts are excluded from production builds but visible in dev mode. Works on posts, portfolio pieces, side projects, pages, and wisdom entries. Every build and deploy prints a line for each draft it left out, so a forgotten one stays visible.
- **`contentWarning`** - Warning text displayed before gated content. When set, the RSS feed shows only this warning with a link instead of the full post content. Pair with `<details>/<summary>` in the markdown body to collapse content on-site.

## Frontmatter Formatting

This section outlines best practices for editing frontmatter in markdown files to prevent parsing errors.

Front matter is **YAML between two `---` lines**: an opening delimiter on line 1, then key/value pairs (plain YAML — do not prefix keys with Markdown heading syntax such as `##`), then a **closing `---`** before the Markdown body. Omitting the closing fence or mixing in heading syntax breaks Eleventy’s parser (gray-matter) and can drop fields silently (for example, `#` starts a YAML comment).

### Description Field Formatting

The `description` field in frontmatter is particularly prone to parsing errors because it often contains:
- Quotes (single or double)
- Colons
- Special characters
- Apostrophes

#### Rules for Description Values

1. **Always quote descriptions** that contain:
   - Colons (`:`)
   - Quotes (`"` or `'`)
   - Special YAML characters (`#`, `|`, `>`, `&`, `*`, `!`, `%`, `@`, `` ` ``)
   - Leading or trailing whitespace

2. **Escaping quotes**:
   - If using double quotes, escape internal double quotes with `\"`
   - Example: `description: "He said \"hello\" to me."`
   - If the string contains single quotes but no double quotes, you can use single quotes
   - Example: `description: 'It's a great day.'`
   - If the string contains both single and double quotes, use double quotes and escape the double quotes
   - Example: `description: "He said \"It's great\" to me."`

3. **Common patterns**:
   ```yaml
   # Simple description (no quotes needed)
   description: A simple description without special characters
   
   # Description with colon (needs quotes)
   description: "A description with a colon: this is important"
   
   # Description with quotes (escape internal quotes)
   description: "He said \"hello\" to me"
   
   # Description with apostrophe (can use single quotes)
   description: 'It's a great day'
   
   # Description with both (use double quotes, escape double quotes)
   description: "He said \"It's great\" to me"
   ```

### Using the Format Utility

When making programmatic changes to frontmatter, use the `formatYamlString` utility:

```javascript
const { formatYamlString } = require('./scripts/utils/frontmatter-utils');

const description = 'He said "hello" to me';
const formatted = formatYamlString(description);
// Result: "He said \"hello\" to me"
```

### Testing

Run the frontmatter test to catch frontmatter parsing errors:

```bash
pnpm run test frontmatter
```

This checks all posts under `src/posts/`, portfolio pieces under `src/portfolio/`, and every top-level `src/*.md` template (for example `about.md`, `now.md`, `changelog.md`, error pages). It will identify parsing errors before they cause build failures.

### Common Errors

1. **Unescaped quotes**: `description: He said "hello"` → Should be: `description: "He said \"hello\""`
2. **Unquoted colons**: `description: This is important: remember it` → Should be: `description: "This is important: remember it"`
3. **Mixed quotes**: `description: "He said 'hello'"` → This is fine, but be consistent
4. **Trailing spaces in quotes**: `description: "Text "` → Remove trailing spaces or quote properly

## Open Graph Images

OG cards are auto-generated for posts, portfolio pieces, side projects, and templates tagged `page`, including nested routes such as `src/wisdom/index.njk`. The card shows a label (`Post`, `Portfolio`, `Side project`, or a page's nav-style path like `/about`), the title sized to fit, and the byline. For a page, the PNG filename comes from `permalink` (for example `/wisdom/` → `wisdom.png`). Design: [OG dark card spec](designs/specs/2026-10-09-og-dark-card-design.md).

Templates that use `pagination:` are skipped by the generator (one file builds many URLs, so a single PNG would be wrong). They fall back to the shared default card, `/assets/images/og/v2/index.png`, which the generator renders from `site.tagline`.

Cards live in a versioned directory (`/assets/images/og/v2/`) because link-preview services cache images by URL. Bump `OG_IMAGE_VERSION` in `scripts/utils/og-image-filename.js` only when a redesign should refresh previews in new shares.

### Usage

- **Auto-generate**: Set `ogImage: auto` or omit the field
- **Manual**: Set `ogImage` to a custom path (e.g., `/assets/images/custom-og.png`)

Posts use `/assets/images/og/v2/YYYY-MM-DD-post-slug.png`, and portfolio pieces use `portfolio-<slug>.png`. Pages use the permalink-derived slug as above.

### Preview

Preview at `http://localhost:8080/ogimages/` with `pnpm run dev` running. Opening the built file from disk does not work: asset URLs are root-absolute site-wide (see [commands.md](commands.md#-open-graph-image-generation)), so `file://` resolves them against your filesystem root.

For technical details on generation, see [commands.md](commands.md#-open-graph-image-generation).

## Portfolio pieces

Pieces live flat in `src/portfolio/<slug>.md` and build at `/portfolio/<slug>/` (`src/portfolio/portfolio.11tydata.js`). They have no dates, in the filename or the front matter: their order comes from the [portfolio lists](#portfolio-lists). `pnpm run test frontmatter` fails a piece with a date. A piece's OG card is `portfolio-<slug>.png`.

To rename a piece's slug, rename the file and its OG card PNG under `src/assets/images/og/v2/` together, update `ogImage`, and add two redirects in `src/_data/redirects.yaml`: the old URL with its trailing slash first, then without. Point any existing redirects at the new URL, so nothing chains.

Pieces moved here from dated URLs on 2026-11-08; the redirects for the old URLs are at the end of `redirects.yaml`.

### Portfolio lists

Every portfolio is a list in `src/_data/portfolios.yaml`: `main` is `/portfolio/`, and every other key builds a page at `/portfolio/<key>/` (`/portfolio/saas/`, or one per opportunity like `/portfolio/microsoft/`). Cards show in the order listed. The file's header comment documents the fields.

- **Curate `/portfolio/`:** reorder or trim `main`'s pieces. `main` takes only `intro` and `pieces`; the page's title and description are in `src/portfolio.njk`.

- **New list:** add a key with `status`, `purpose` (finishes the banner's "pieces I picked …", like "for o9 Solutions"), `title`, `description`, optional `intro`, and `pieces` (`/portfolio/<slug>/` and `/sides/<slug>/` URLs). Start it as `status: draft` to see it under `pnpm run dev` only.
- **Group it:** in any list but `main`, use `groups` in place of `pieces`. Each group has a `heading` and its own `pieces`. Use groups when a list holds two kinds of work, as `saas` does.
- **Side projects:** a `/sides/` card in a portfolio is labeled "Side project" automatically. No other card has a label.
- **Copies of pieces:** every list but `main` gets its own copy of each portfolio piece, at `/portfolio/<key>/<slug>/`, so a visitor stays in that list. A banner at the top of the list and its copies says what it's for and links back, so the intro doesn't need to link to the main portfolio. The build makes and removes them; edit only the original piece. The key shows in every copy's address, so choose a neutral one if that matters.
- **Publish it:** set `status: live`. It stays hidden (`noindex`, out of the sitemap) unless it says `indexed: true`. Opportunity lists should always stay hidden.
- **Retire it:** set `status: retired` the day the opportunity closes. The page stops building, and its URL 302s to `/portfolio/`. Its copies go too, and their addresses lead to the original pieces. Keep the entry and its key: they keep old links working, and its pieces, order, and wording on record. To reuse a retired list, copy it under a new key, or set it back to `live`.
- **Curating:** `/portfolio/all/` is a hidden index of every piece and the lists it's in.

`pnpm run test portfolios` checks the file, and warns about any piece that's in no list. Spec: [portfolios from one list file](designs/specs/2026-11-08-two-portfolios-design.md).

## PDF Pages

Portfolio items can display PDFs page-by-page as images with notes.

### Setup (First Time Only)

PDF conversion requires Poppler, which can be installed via Homebrew:

```bash
brew install poppler
```

This is a one-time setup. After installation, you can convert PDFs as needed.

### Converting a PDF

1. Run the conversion script you need:
   - **Slides + speaker notes (recommended when you have a `.pptx`):** export a **PDF** and the **same deck as `.pptx`** from Google Slides or PowerPoint, then:
     ```bash
     pnpm run convert-presentation "path/to/deck.pdf" "path/to/deck.pptx" [year/month]
     ```
     One-time: `pnpm run setup-deck-python` (project venv with `python-pptx`; avoids Homebrew PEP 668 pip errors). See [commands.md § PDF page conversion](commands.md#-pdf-page-conversion) for full detail.
   - **PDF + your own notes file:** `pnpm run convert-pdf-with-notes "file.pdf" "notes.txt" [year/month]`
   - **PDF only (placeholder captions):** `pnpm run convert-pdf "path/to/file.pdf" [year/month]`

   The `year/month` parameter is optional. If omitted, it defaults to the current year/month (e.g., `2024/12`).

   If Poppler is not installed, the script will provide clear error messages with installation instructions.

   For technical details on what each command does, see [commands.md](commands.md#-pdf-page-conversion).

2. Copy the generated template into your portfolio item markdown file

3. If you used `convert-pdf` only, add notes for each page in the `<figcaption>` elements; with `convert-presentation` or `convert-pdf-with-notes`, captions are pre-filled from the deck or notes file (edit as needed)

### Example

```bash
pnpm run convert-pdf "Product Trio.pdf" 2022/12
```

This generates:
- Images: `src/assets/images/2022/12/product-trio-page-1.png`, `product-trio-page-2.png`, etc.
- PDF: `src/assets/pdfs/2022/12/Product Trio.pdf`
- Markdown template with figure elements for each page

### Template Output

The script generates markdown like this:

```markdown
<figure>
  <img src="/assets/images/2022/12/product-trio-page-1.png" alt="[Describe page 1]">
  <figcaption>Page 1: [Add notes about this page]</figcaption>
</figure>

<figure>
  <img src="/assets/images/2022/12/product-trio-page-2.png" alt="[Describe page 2]">
  <figcaption>Page 2: [Add notes about this page]</figcaption>
</figure>

[Download full PDF](/assets/pdfs/2022/12/Product Trio.pdf)
```

Replace the placeholder notes with actual descriptions for each page.

Replace each `[Describe page N]` with alt text: the slide's headline and whatever it shows that the caption doesn't say. Don't repeat the caption, and don't leave it empty, since each image is also a link to its larger version. `pnpm run test markdown` fails until they're all written.

### Notes

- Notes are written in markdown (in `<figcaption>` elements), consistent with other portfolio items
- Images follow the same directory structure as other portfolio images
- PDFs are stored in `src/assets/pdfs/` for reference and download
- The conversion happens during authoring, not during build

## Images with Captions

Images with captions use an extended markdown syntax that automatically generates optimized, responsive images.

### Syntax

```markdown
![Alt text](/assets/images/path/to/image.png)
*Caption text here*
```

The image will be automatically:
- Optimized in multiple sizes (WebP and JPEG formats)
- Wrapped in a `<figure>` element with `<picture>` for responsive images
- Lazy-loaded for better performance
- Linked for progressive enhancement so readers can open a near-fullscreen lightbox (or the large image URL without JavaScript)

### Example

```markdown
![Dashboard view](/assets/images/2022/12/dashboard.png)
*Main dashboard showing key metrics and navigation*
```

This generates a `<figure>` element with:
- Responsive `<picture>` element with multiple image sizes
- Optimized WebP and JPEG formats
- Lazy loading and async decoding
- Caption in a `<figcaption>` element

### Notes

- Images are automatically optimized during build
- Multiple sizes are generated for different screen sizes
- Images are stored in `/img/` directory in the output
- Captions are optional - omit the italic line if no caption is needed
- Standard markdown image syntax (without caption) still works and images are still optimized

## Redirects

Handle URL changes (e.g., corrected post dates) using server-side 301 redirects.

### Create a Redirect

1. Edit `src/_data/redirects.yaml`
2. Add a redirect entry:

```yaml
redirects:
  - from: /old/path/
    to: /new/path/
```

3. Rebuild the site. Redirect rules are automatically generated in `.htaccess` during build.

### Redirect Format

- **`from`**: Old URL path (relative, with leading slash)
- **`to`**: New URL path (relative or absolute URL)

Examples:
```yaml
redirects:
  # Date correction
  - from: /2022/11/09/post-slug/
    to: /2022/11/08/post-slug/
  
  # Absolute URL redirect
  - from: /old-page/
    to: https://example.com/new-page/
```

### How It Works

Redirects are generated as Apache `Redirect 301` rules in `.htaccess` during the build process. This provides:
- Proper 301 redirects (better for SEO than client-side redirects)
- Fast server-side redirects (no page load required)
- Centralized management in a single YAML file

The redirect section in `.htaccess` is auto-generated and should not be edited manually.

### When to Use

- Post date corrections
- Slug changes
- URL structure migrations
- Any permanent URL change preserving old links
- Addressing high-volume 404 errors when the resource exists

## Short links (QR / print)

Permanent two-character links at `HTTPS://JONPLUMMER.COM/XX` for printed matter and QR codes. Uppercase-only payloads encode denser in QR alphanumeric mode.

### Rules

- Slug: exactly two characters from A–Z and 2–9, excluding O and I (and digits 0/1)
- Redirects are **302** (retargetable; browsers do not cache them forever like 301s)
- Never delete a row; never reuse a slug. Retarget `to`, or set `retired: true` and point at `https://jonplummer.com/`
- Destinations must be absolute `https://` URLs (this site or elsewhere). Any valid address works, including a query string, a fragment (`/about/#contact`), and percent-encoding. `shortlink add` encodes spaces and non-ASCII characters for you; in a hand edit, write them encoded (`%20`)
- Two addresses that differ only in a trailing slash are the same destination. A different query string or fragment makes a different one, so two videos on one site get two slugs
- Unlisted: no public index page

### Add or look up a link

```bash
pnpm run shortlink find https://jonplummer.com/about/   # reverse lookup first
pnpm run shortlink add https://jonplummer.com/about/ --note "cards 2026"
pnpm run shortlink get AB
pnpm run shortlink qr AB --out ./tmp-qr   # SVG + PNG, full uppercase URL
```

`add` puts the new link at the end of `src/_data/shortlinks.yaml` and leaves every other line as it is, comments included. Or edit the file directly. Rebuild, then deploy — `.htaccess` RewriteRules are generated at build time. Deploy purges shortlink URLs from Cloudflare when `.htaccess` changes, then smoke-checks live 302s.

Canary slug **`JP`** → home is reserved for deploy smoke; do not retire it.