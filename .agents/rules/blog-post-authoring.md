---
description: Conventions for Eleventy posts under src/posts (paths, front matter, drafts).
paths:
  - 'src/posts/**/*.md'
---

## Paths and filenames

- Location: `src/posts/YYYY/YYYY-MM-DD-kebab-slug.md`
- The folder **`YYYY`** must match the calendar year in **`date`** and in the filename prefix.
- Portfolio pieces don't go here. They live flat in `src/portfolio/kebab-slug.md` and build at `/portfolio/<slug>/`, with no date in the filename or front matter. `pnpm run test frontmatter` fails if a `portfolio`-tagged file is under `posts/`.

## Required front matter

- `layout: layouts/single_post.njk`
- `title`
- `date` — date-only `YYYY-MM-DD` (Los Angeles–aligned semantics per project docs) or full ISO with offset; must agree with the filename date
- For a new post with no date given, default to tomorrow in `America/Los_Angeles`.
- `tags` — must include `post` (scalar `tags: post` or a YAML list)

## Drafts

- `draft: true` — excluded from **production** builds; still built in **dev** (`eleventy/config/preprocessors.js`).
- Remove `draft` or set `draft: false` when publishing; then run `pnpm run test frontmatter`.

## Optional / careful fields

- `description` — quote when it contains colons, quotes, or YAML-friction characters (`docs/authoring.md`, Frontmatter Formatting).
- `ogImage` — omit or rely on auto-generation unless setting a concrete path.
- `permalink` / URL changes — prefer `src/_data/redirects.yaml` for old URLs (`docs/authoring.md`, Redirects).

## Detail

See `docs/authoring.md` and `docs/templates/post-template.md` at the repository root.
