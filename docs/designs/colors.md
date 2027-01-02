# Colors

Live tokens live in `src/assets/css/jonplummer.css` (`:root` with `light-dark()`). The `/color/` gallery **Default (site)** preset and `src/_data/colorLabSchemes.js` **`default`** key should stay aligned with that file.

## Site palette (revision 2026)

Cool chrome; lived interactive colors are **ink** (`--text-color`), **quiet** (`--text-color-light`), and **accent** (`--link-color`). APCA-tuned OKLCH; `light-dark()` picks light vs dark.

Export/lab aliases (same three colors on the live site and in `/color/` paste): `--link-hover-color` / `--link-active-color` → `var(--link-color)`; `--link-visited-color` → `var(--text-color-light)`. Gallery generators invent **accent** only; APCA nudge/filter uses ink / quiet / accent pairs. Exploratory hue-wheel markers may still show extra recipe spokes that are not separate CSS roles.

Control focus uses the same accent: `--focus-ring-color` → `var(--link-color)`, `--focus-ring-width` `2px`, `--focus-ring-offset` `2px`. Applied to buttons, form controls, summaries, and the skip link. Links keep accent recolor + underline and do not take the ring.

### Light mode

- Background (outer field token `--background-color`): `#f1f3f7` — `oklch(96.4% 0.0058 264.53deg)` — still used for code panels, lightbox chrome, gallery mixes; **not** the body mat (body is one sheet with content background as of 2026-08)
- Content background: `#f8f8f8` — `oklch(98% 0 0deg)` — also the live page field (`body` + header/main/footer)
- Text: `#2a2d32` — `oklch(29.6% 0.01 260.71deg)`
- Text light: `#5c6169` — `oklch(49.1% 0.0142 259.82deg)` (quiet ink: tagline, captions, license, disclosures, visited, EOF square)
- Border: `#d8dce3` — `oklch(89.3% 0.0105 261.79deg)`
- Link: `#c92f2b` — `oklch(55% 0.1911 27.41deg)` (accent). Was `#d63d36`, 58.6%, until 2027-01-01; that red was 4.33:1 on the page, under the 4.5:1 minimum for text

### Dark mode

- Background (token `--background-color`): `oklch(10% 0.0058 264.53deg)` — same non-body uses as light; not a surrounding mat
- Content background: `oklch(22% 0 0deg)` — live page field
- Text: `oklch(93% 0.01 260.71deg)`
- Text light: `oklch(78% 0.0142 259.82deg)`
- Border: `oklch(38% 0.0105 261.79deg)`
- Links: cooler denser red `oklch(75.9% 0.1444 18deg)` (`#ff888e`) — same family as light accent, not a pale brass lift of the light hue; APCA on content field is soft (~Lc 56, below preferred 75 / min 60) by choice for nav weight

### Placement rules (summary)

Lived colors only: **ink**, **quiet**, **accent**.

- **Site header**: ink, underlined on hover; the current section is page color on an accent block
- **Nav** (pagination, post-nav, utility sibling): accent → hover **ink**; no visited treatment
- **Reading** (post/page body, link-posts, portfolio cards): ink → hover accent; visited **quiet**; underlined
- **Controls** (Show/Hide, demo pop-out, lightbox buttons): ink → hover accent; no visited treatment
- **Quiet chrome** (license/`/colophon`, lab `.site-disclosure`): quiet → hover ink; no visited treatment
- **Logotype / mark**: ink → hover accent
- **EOF square**: quiet ink (`--text-color-light`)

See `docs/designs/color-theme-exploration.md` for gallery tooling and APCA workflow.

---

## Historical reference (pre–2026 site default)

The previous live palette was based on **DR10a** (warm green-grey chrome). Kept here for posterity and comparison in the gallery (**DR10a** preset).

### Rams palette swatches

Color ideas inspired by https://www.presentandcorrect.com/blogs/blog/rams-palette and found at https://mcochris.com:

- DR01: #aab7bf, #736356, #bfb1a8, #ad1d1d, #261201
- DR02: #84754a, #3a3124, #96937d, #b9ada4, #0d0000
- DR03: #bf7c2a, #c09c6f, #5f503e, #9c9c9c, #e1e4e1
- DR04: #84764b, #b7b183, #372e2d, #bcb3a6, #dbd7d3
- DR05: #af2e1b, #cc6324, #3b4b59, #bfa07a, #d9c3b0
- DR06: #ed8008, #ed3f1c, #bf1b1b, #736b1e, #d9d2c6
- DR07: #ae2f25, #e15e3e, #315b7b, #292a2e, #50474c
- DR08: #a43f14, #bd7033, #d8a367, #bebab0, #9a9a9a
- DR09: #c5441f, #f07032, #40341f, #8b8178, #d9cab8
- DR10: #0d703f, #f1b73a, #e6423a, #5b4a3b, #d3d8d2

Adjusted for contrast (WCAG AA):

- DR06a: #ed8008, #ed3f1c, #bf1b1b, #736b1e, #dadccf
- DR10a: #0d703f, #d97706, #e6423a, #5b4a3b, #d3d8d2, text: #2a2a2a

### Legacy light mode (DR10a-based)

- Background: #d3d8d2 (DR10 light gray)
- Content background: #fff
- Text: #2a2a2a
- Text light: #5a5a5a
- Border: #d0d0d0
- Link: #d63d36
- Link hover: #b26205
- Link visited: #5b4a3b (DR10 dark brown)
- Link active: #0d703f (DR10 green)

### Legacy dark mode (DR10a-based)

- Background: #1a1a1a
- Content background: #2d2d2d
- Text: #e0e0e0
- Text light: #b0b0b0
- Border: #4a4a4a
- Link: #ff6b6b
- Link hover: #f1b73a
- Link visited: #a89585
- Link active: #2db366
