# /hire/ and the reading column: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put the prose pages in the post reading column, then rebuild `/hire/` as a run of post-style articles.

**Architecture:** A page can declare `ownArticles: true`, meaning its layout or content supplies its own `article` elements and titles. `base.njk` then skips its automatic `h1` and marks `main` with `data-own-articles`, which the end token CSS keys on. A new layout, `layouts/page.njk`, sets the flag and wraps ordinary content in one article. `/hire/` sets it itself and writes its seven articles.

**Tech stack:** Eleventy 3, Nunjucks, markdown, vanilla CSS, the repo's own test runner. No new dependencies.

**Spec:** [2026-12-31-hire-page-and-reading-column-design.md](../specs/2026-12-31-hire-page-and-reading-column-design.md). The `/hire/` copy is there in full and isn't repeated here.

## Global constraints

- `/hire/` stays a markdown file, with as much HTML as it needs and as little as is sensible.
- No prices on `/hire/`, and no jump links beyond the one in the opening paragraph.
- `/portfolio/`, `/portfolio/<list>/`, `/sides/`, `/wisdom/`, `/color/`, `/type/`, and `/ogimages/` don't change, except that portfolio lists missing their title get it back (Task 1, Step 3).
- Use the design tokens in `jonplummer.css`. No JavaScript.
- Copy comes from the spec word for word.
- Three commits, straight to `main`: the title fix, then one per task. No push or deploy unless Jon asks.

## Review focus

- A page whose layout was switched but still has its typed-in "(updated …)" line shows the date twice. Task 1 checks for it.
- A prose page printed on paper: the end tokens stay hidden, as they are now. Task 1 checks for it.
- The 404 page's suggestions script finds its container inside the new article. Task 1 checks for it.
- Someone following a link to `/about/#recommendations` or `/hire/#leader` lands on the right heading. Task 2 checks for it.
- A figure or `dl` in `hire.md` with a missing blank line renders as raw markdown. Task 2 checks for it.

---

### Task 1: The reading column

**Files:**
- Create: `src/_includes/layouts/page.njk`, `scripts/test/page-titles.js`
- Modify: `src/_includes/base.njk` (the `main` element), `scripts/test-manifest.js`, `docs/tests.md`, `src/assets/css/jonplummer.css` (the "End-of-post token" rules)
- Modify: `src/about.md`, `src/now.md`, `src/colophon.md`, `src/changelog.md`, `src/friends.md`, `src/technologies.md`, `src/readme.md`, `src/404.md`, `src/500.md`

**Interfaces:**
- Produces: front matter `ownArticles: true` (skips the automatic `h1`, adds `data-own-articles` to `main`), front matter `showUpdated: true` (read only by `page.njk`), and the anchor `/about/#recommendations`.

- [ ] **Step 1: Keep a copy of the current build.** Run `pnpm run build`, then copy `_site` to the session's scratch folder as `site-before`.

- [ ] **Step 2: Write the test, `scripts/test/page-titles.js`.** Follow the shape of `critical-css.js` (`runTest`, `addFile`, `addIssue`), with cheerio. For every built HTML file whose `main` has the word `page` in `data-tags`, collect the text of `main > h1` and `main > article > header > h1`. Nested previews in the labs are out of reach of those selectors on purpose.
  - No titles: fail with `page shows no title`.
  - Any text that appears twice: fail with `page shows its title twice: <text>`.
  - Register it in `scripts/test-manifest.js` as id `page-titles`, groups `['fast', 'post']`, name `Page titles`, description `Every page shows its title exactly once`, emoji `🏷️`. Add it to the Fast list in `docs/tests.md`, with a short section like its neighbors'.

- [ ] **Step 3: Run it on the current build, and fix the bug it finds.** `pnpm run test page-titles`. Expected: one failure, `/portfolio/o9-solutions/` with `page shows no title`. `hidePaginatedH1` in `base.njk` is meant for page 2 and up of the blog index, but portfolio lists are paginated too, one per page, so every list after the first loses its title. Add `/portfolio/` to the exception that `/wisdom/` already has, and update the comment. Rebuild and rerun. Expected: pass. Commit this on its own, with the test, as `Show the title on every portfolio list`. Then copy `_site` to `site-before` again, so Step 9 compares against the fixed build.

- [ ] **Step 4: Create the layout, and switch only `about.md` to it.** The rest of `page.njk`:

```njk
---
layout: base.njk
purpose: prose page in the post reading column
ownArticles: true
---
<article>
    <header>
        <h1>{{ title | smartquotes | safe }}</h1>
    </header>
    <section>
        {{ content | safe }}
    </section>
    {% if showUpdated %}
    <footer>
        <p class="posted-on">Updated <time datetime="{{ date | postDateAttr }}">{{ date | postDate }}</time></p>
    </footer>
    {% endif %}
</article>
```

- [ ] **Step 5: Build and watch the test fail.** `pnpm run test page-titles`. Expected: `/about/` fails with `page shows its title twice`, because `base.njk` doesn't know the flag yet.

- [ ] **Step 6: Teach `base.njk` the flag.** Add `and not ownArticles` to the condition around the `h1`, and `{% if ownArticles %} data-own-articles{% endif %}` to the `main` tag. Build and rerun. Expected: pass.

- [ ] **Step 7: Fix the end tokens.** Next to the existing token rules, with a comment saying why:

```css
main[data-own-articles]::after,
main[data-own-articles] > article:not(:last-of-type) section::after {
  content: none;
}
```

- [ ] **Step 8: Switch the other eight pages** to `layout: layouts/page.njk`. Set `showUpdated: true` on about, now, colophon, and friends, and take out the typed-in date:
  - `about.md`, `colophon.md`: remove the `(updated …)` line.
  - `now.md`: the opening line becomes `This is a [now](https://nownownow.com/about) page, and if you have your own site [you might consider making one](https://nownownow.com/about), too.`
  - `friends.md`: the opening line starts at `Inspired by`.
  - `about.md`: `## Recommendations` becomes `<h2 id="recommendations">Recommendations</h2>`, with blank lines around it.

- [ ] **Step 9: Verify.**
  - `pnpm run build` and `pnpm run test fast` pass.
  - `grep -riE '\(updated|Updated [A-Z][a-z]+ [0-9]+' _site/{about,now,colophon,friends}/index.html` finds no typed-in date. The new one has a `<time>` tag in the middle, so it doesn't match.
  - `diff -r` against `site-before`, leaving out the CSS file: only the nine pages differ. Anything else needs an explanation before going on.
  - Serve `_site` locally and open a wrong address through `/404.html`. The suggestions still appear.
  - Screenshots of the nine pages at 1200px and 500px, light and dark, plus `/portfolio/`, `/sides/`, and `/wisdom/` to confirm they look the same as before. In print preview, `/about/` shows no tokens.

- [ ] **Step 10: Commit** the rest of the files above, plus the spec, this plan, and `docs/ideas.md`, as `Put the prose pages in the reading column`.

### Task 2: /hire/

**Files:**
- Modify: `src/hire.md` (everything below the front matter), `src/assets/css/jonplummer.css`, `docs/ideas.md`, `docs/designs/specs/2026-12-31-hire-page-and-reading-column-design.md` (status line), `docs/agent-memory.md`
- Create, in `src/assets/images/2026/12/`: `hire-pump.png`, `hire-sprint-wall.jpg`, `hire-say-think-feel-do.png`

**Interfaces:**
- Consumes: `ownArticles: true`, `/about/#recommendations`.
- Produces: `/hire/#leader`.

- [ ] **Step 1: Make the three pictures** with `sips`, and look at each one:
  - `hire-pump.png`: 276×276 from `2022/12/1_status.gif`, offset 3 down and 148 across.
  - `hire-sprint-wall.jpg`: 2080×1560 from `2025/02/what-even-is-a-concept-sprint-page-17.png`, offset 60 down and 70 across.
  - `hire-say-think-feel-do.png`: 1560×1620 from `2022/05/discovery-interview-training-page-21.png`, offset 33 down and 705 across.
  - All three need to be world-readable (mode 644), or the build fails.

- [ ] **Step 2: Rewrite `src/hire.md`.** Keep `layout: base.njk`, add `ownArticles: true`, and set `date` to the day it's built. Leave the other front matter alone. Each article has this shape, and the blank lines are what make the markdown inside it render:

```html
<article id="shipped">
<header><h1>Customers struggling with something you've shipped?</h1></header>
<section>

## Router support calls fell about 70% after we redesigned setup

![Three opened router boxes side by side](/assets/images/2016/03/router-setup-competitive-packouts.jpg)
*Comparing how routers came out of the box*

In-home studies showed…

<dl class="portfolio-summary">
<div><dt>Design research</dt><dd>I run usability tests…</dd></div>
</dl>

</section>
<footer><p class="posted-on">Belkin</p></footer>
</article>
```

  - Ids: `new`, `shipped`, `inhouse`, and `leader` on the four client sections. None on the others.
  - "Hire me" has `<div class="hire-strip">` inside its `header`, after the `h1`, holding four `img` elements with `alt=""` in the spec's order. The Velop one carries `style="object-position: 50% 59%"`.
  - "Need a design leader?" has `<dl class="hire-numbers">` right after its `h2`, with the number in `dt`.
  - Quotes are markdown blockquotes, each followed by its attribution as a paragraph.
  - Alt text: "A whiteboard covered in sketches and sticky notes" for the wall, and "A line drawing of a face in profile, labeled say, think, feel, and do" for the drawing.

- [ ] **Step 3: Add the CSS** after the portfolio summary rules, under a comment naming `/hire/`. The image transform wraps most pictures in `picture`, so the rules target `img` by descendant:
  - `.hire-strip`: a grid of `repeat(2, 1fr)`, and `repeat(4, 1fr)` from 40rem. `gap: var(--gutter)`, `width: 100%`, `margin-block-end: var(--spacing-xs)`.
  - `.hire-strip img`: block, full width, `aspect-ratio: 1`, `object-fit: cover`, 1px `var(--border-color)` border.
  - `:is(#new, #shipped, #inhouse) figure img`: block, full width, `height: auto`, `aspect-ratio: 16/9`, `object-fit: cover`, the same border.
  - `#inhouse figure img`: `object-fit: contain` on a white background.
  - `.hire-numbers`: a grid with `gap: var(--gutter)` and `margin-block: var(--paragraph-spacing)`, three columns from 40rem. `dt` is `var(--font-family-display)`, semibold, 3.5rem on a line height of 1. `dd` has no margin.

- [ ] **Step 4: Verify.**
  - `pnpm run build` and `pnpm run test fast` pass, including `page-titles`, `spell`, and `internal-links`. Then `pnpm run test a11y`.
  - In `_site/hire/index.html`: seven articles in `main`, three `figure` elements each with a lightbox link, no `$`, and no stray `##`, `![`, or `*` at the start of a line.
  - Screenshots at 1200px and 500px, light and dark, next to the mock (`docs/designs/scratch/hire-mockups/b4.html`). One end token, on the last article.
  - The links to `#leader` and `/about/#recommendations` land on their headings.

- [ ] **Step 5: Update the docs.** In `ideas.md`, move the `/hire/` item to Done as one line, take the reading column bullet out of item 7, and leave the two polishing items. Mark the spec built. Add to `docs/agent-memory.md` what `ownArticles` and `showUpdated` do and which pages use them.

- [ ] **Step 6: Commit** as `Rebuild /hire/ as a run of articles, with pictures and without prices`. Then show Jon the built page before any deploy.
