# Site header: two columns, one field per link

Status: agreed with Jon in a working mockup and built on 2027-01-01. Checked in Chrome only; Safari and a real phone are still to do.

Mockup: https://claude.ai/artifact/7B3VdvJHKC6aaXEx1bg5aL (private to Jon). It runs the site's own pages and stylesheet with the new header on top.

## Why

The header works but says little. The nav floats at the far right, on no line the page uses. It never shows which page you're on: `nav.njk` sets `aria-current`, but no header style draws it, and case studies don't set it at all. It also scrolls away, so someone halfway through a case study has no link to `/hire/`.

The influences are Josef Müller-Brockmann's grids (give each thing a field and keep it there) and Jacques Bertin's *Semiology of Graphics* (every mark carries information).

## Goals

- The nav sits on the page's own column line.
- One strong mark shows where you are, on section pages as well as the four nav pages.
- The header stays within reach while you read, and takes little room.
- It looks deliberate at every width and in every state, keyboard focus included. Nothing should feel accidental (Jon).

## Not doing

- Any new data in the nav: counts, timelines, outlines, search.
- Folding the words to slashes on scroll. Jon likes the idea, but phones have no hover to bring the words back, and the header shouldn't key on device type.
- A menu behind the logo. If you have to tell people to touch the logo, it isn't a nav (Jon).
- Changes to the footer nav.

## Design

### Two columns

The header uses the post grid: one third for home, two thirds for the links. The first link starts where the text starts. The nav is two thirds wide until that would go under 252px, then holds 252px, and on small phones takes what the mark leaves.

Four links, always in the same order: `/home`, `/about`, `/portfolio`, `/hire`. `/home` is no longer dropped on the home page, so nothing moves between pages.

### Fields

The home link and the four nav links each own a field: a rectangle the full height of the header. One rectangle does three jobs.

- It's the click area.
- It's what the red block fills when you're in that section.
- It's what the focus ring outlines, edge for edge.

Home is the whole left column. The mark, name, and tagline are one link and one tab stop, named "Jon Plummer – home." The `h1` stays in the markup as plain text and is never hidden from screen readers, even when it's faded out.

### Where you are

| Page | Red block |
| --- | --- |
| `/`, `/page/N/`, posts | `/home` |
| `/about/` | `/about` |
| `/portfolio/`, portfolio lists, case studies | `/portfolio` |
| `/hire/` | `/hire` |
| Everything else (`/now/`, `/sides/`, `/wisdom/`, `/colophon/`, and so on) | None |

Use `aria-current="page"` on the page itself and `aria-current="true"` inside a section. When you move between pages, the block slides to its new field through the view transitions the site already has.

### Scrolling

At the top of a page the header is 136px tall. It sticks as you scroll and ends up a 48px strip with a 2px ink line under it. The mark shrinks from 60px to 29px at the same rate as the scroll. The name and tagline fade out in the first 35px. The links never move sideways.

### Width

The lockup shows whole or not at all. Below 62rem the left column can't hold the longest tagline, so the name and tagline fade out together and the mark stands alone.

Everything else changes continuously with the window, with no breakpoints. Below about 390px the mark at rest eases down from 60px to 29px so that four links still fit at 320px.

### Focus

- The ring is 2px of ink, the same weight as the line under the strip, drawn inside the edge of the field. Red means "you are here" and ink means "the keyboard is here."
- On the red block, a 2px line in the page color sits inside the ring, because ink on red alone is only 2.6:1.
- "Skip to content" takes over the whole header while it has focus. A small box cut across the mark.
- Each link's own box is only 48px tall and a pseudo-element makes up the rest of the field. With a full-height link, Chrome scrolled the page up on every tab press while the header was a strip.

### The red, everywhere

The light-mode accent goes from `oklch(58.6% 0.1911 27.41deg)` (`#d63d36`) to `oklch(55% 0.1911 27.41deg)` (`#c92f2b`). Jon wants one red throughout, so this is a change to `--link-color`, not a new token for the block. Dark mode stays as it is.

| Light mode | Old | New |
| --- | --- | --- |
| Page color on the red block | 4.33:1, Lc 72 | 5.04:1, Lc 76 |
| Red link text on the page | 4.33:1, Lc 67 | 5.04:1, Lc 71 |
| Red link text on code panels | 4.14:1, Lc 63 | 4.81:1, Lc 68 |

The old red was under WCAG's 4.5:1 for text in all three. In dark mode, the dark text on the block is 7.55:1 and Lc 57.

Places that hold a copy of the old red:

- `src/assets/css/jonplummer.css`, the token
- `src/_data/colorLabSchemes.js`, the `default` scheme, lines 13–16. Line 145 is the historical DR10a scheme and stays
- The 11 figures in `src/assets/images/` that carry the site's tokens. Rerun `generate-figures`; `test figure-tokens` fails until they match
- `src/_includes/partials/color-gallery-embed-inner.html`, generated by `scripts/color-explore/generate-gallery.js`
- `docs/designs/colors.md`. Line 20 is the current value and line 77 is a historical scheme
- `src/assets/demos/usage-chan/index.html`, its `--accent`, which copies the site token

OG cards render in dark mode, so their color doesn't change.

### Tagline

In `src/_data/site.js`, "Value turns up where the data leads" becomes "Go where the data leads." Edit it in place: the pool keeps its length and order, so no other page's tagline changes. Any new tagline has to measure 215px or less at 16px, the width of "Care shows up in the product," or the 62rem breakpoint has to move.

## Building it

- **No script.** The mockup uses a little JavaScript to place the block and as a fallback. The site needs neither. Draw the block as the background of the current link's field. Put the sticky header and its scroll-driven animation inside `@supports (animation-timeline: scroll())`, so a browser without it keeps a header that scrolls away, like today's.
- **The sliding block.** It needs a `view-transition-name` that exists once per page. Try it on the field's pseudo-element first. If that isn't reliable across browsers, use a real element inside the current link.
- **Anchors.** A sticky strip covers 48px. `:target` has `scroll-margin-block: 5ex`, which isn't enough, so set `scroll-padding-top` on `html`. Check the footnotes and the jump link on `/hire/`.
- **Scope.** Scope the new rules to `body > header`. `/color/`, `/type/`, and the OG previews reuse `hgroup` and `.site-lockup`.
- **Print.** The print styles keep only the site title. The name will be absolutely positioned, so reset that in print.
- **Reduced motion.** The scroll-linked shrink follows the reader's own scrolling, so it can stay. The sliding block already stops with the view transitions.

## Checks

- Tests most likely to need changes: `site-branding`, `preview-site-lockup`, `color-contrast` (add the page color on the accent as a pair), `figure-tokens`, `critical-css`, `html`, and `accessibility`.
- Rerun the focus audit on its usual sample, scrolled and not.
- Look at 320, 390, 574, 864, 991, 992, and 1200px, in light and dark, at the top and scrolled.
- The mockup has only been measured in Chrome. Check Safari on the Mac and an iPhone, mostly for how the mark shrinks.

## Settled last

Jon agreed to both on 2027-01-01.

1. **The lockup leaves whole at 62rem (992px).** The plan was to hide only the tagline there and keep the name to 54rem. With the tagline gone, the name sits beside the top half of the mark with nothing under it, which is the problem Jon raised earlier. Leaving together follows his rule that the name goes when the full lockup doesn't fit. The cost is that the name leaves before the page drops to one column.
2. **No red block on pages outside the nav.**

## Found while building

- The older `nav ul` rule sets its own gap. Left alone, it overrides the nav's gap, so the fields miss the red block and the row overflows below 385px. The header's list sets `gap: normal`.
- `scroll-padding` keeps focused content clear of the strip, but it also makes Chrome scroll the page up when a header link takes focus. The fields cancel it with a negative `scroll-margin`.
- During the slide, the browser scales the block's picture by width and keeps its proportions. On a phone, where each block is as wide as its word, the block grew from 136px to 184px on the way to `/portfolio`. The slide now moves a plain red box and hides the pictures. The page being opened supplies the rule, so an old cached page still shows the old slide.

## Reference CSS

This is the mockup's header stylesheet. The `#top` and `.blk` names and the `--p` fallback belong to the mockup. Keep the measurements and the structure of the fields.

```css
/* === Site header ===
   One breakpoint, 62rem: below it the column can't hold the longest tagline,
   so the name and tagline leave together and the mark stands alone. Everything
   else is continuous.
   --p   0 at the top of the page, 1 once the header is a strip (fallback only)
   --mk  the mark at rest: 60px, easing down to strip size on small phones */
@property --name{syntax:"<number>";inherits:false;initial-value:1}
:root{--strip:48px;--link-color:light-dark(oklch(55% .1911 27.41),oklch(75.9% .1444 18)); /* site-wide: light was 58.6% */--H:136px;--p:0;--mk:clamp(29px,29px + (100vw - 320px)*.45,60px);--s0:tan(atan2(var(--mk),60px));--top:42px;--ease:cubic-bezier(.2,.7,.2,1)}
body > header#top{display:block;position:sticky;top:calc(var(--strip) - var(--H));z-index:10;max-width:none;width:100%;height:var(--H);padding:0;background:var(--content-background-color)}
#top::after{content:"";position:absolute;inset:auto 0 0;height:2px;background:var(--text-color);opacity:var(--p);pointer-events:none}
#top .in{position:relative;max-width:var(--max-width);height:100%;margin:0 auto;padding-inline:var(--gutter)}

/* Two columns: home owns the left one, the nav the right one. --n is the nav's width. */
#top .in > *{--c:calc(100% - 2*var(--gutter));--n:min(max((var(--c) - var(--gutter))*2/3,252px),var(--c) - var(--mk) - 16px);--ng:clamp(4px,12px + (var(--n) - 252px)*.12,2rem)}
/* space between the home field and the first link's: the same as between links */
#top .site-lockup{--sep:max(0px,var(--ng) - 24px)}

/* Fields. The home link and the nav links each own one rectangle, the full height of
   the header. It is the click area, it is what the red block fills, and it is
   what the focus ring outlines, edge for edge. The link's own box is only as
   tall as the strip, so focusing it never scrolls the page. */
#top .field::before{content:"";position:absolute;inset:calc(-88px + 88px*var(--p)) calc(-1*var(--pad)) 0}
#top .field:focus-visible{outline:0}
#top .field:focus-visible::before{outline:2px solid var(--text-color);outline-offset:-2px}
/* on the red block the ink ring gets an off-white line inside it, so it shows against the red too */
#top .field[aria-current]:focus-visible::before{box-shadow:inset 0 0 0 4px var(--content-background-color)}
/* The skip link's field is the whole header: while it has focus, it covers everything or nothing. */
#top a.skip{--pad:0px}
#top a.skip:focus{position:absolute;inset:auto 0 0;z-index:30;display:flex;align-items:center;width:auto;height:var(--strip);margin:0;padding:0 0 0 calc(max(0px,(100% - var(--max-width))/2) + var(--gutter));overflow:visible;background:none;color:var(--text-color);text-decoration:none;outline:0}
#top a.skip::before{z-index:-1;background:var(--content-background-color)}

/* lockup: no room for all of it, so name and tagline leave together and the mark stays */
#top .site-lockup{display:block;margin:0}
#top .site-mark-link{--pad:clamp(6px,6px + (100vw - 380px)*.045,12px);position:absolute;left:calc(var(--gutter) + 3px);bottom:0;height:var(--strip);width:calc(var(--c) - var(--n) - 3px - min(12px,var(--ng)/2) - var(--sep))}
#top .site-mark-link::before{right:0}
#top .site-mark-link:hover ~ hgroup h1{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.12em}
#top .site-mark{position:absolute;left:0;top:-43.8px;width:60px;height:60px;margin:0;transform-origin:0 0;transform:translateY(calc((1 - var(--p))*(60px - var(--mk)) + var(--p)*53.65px)) scale(calc(var(--s0) + var(--p)*(.4833 - var(--s0))))}
#top hgroup h1{text-wrap:nowrap}
#top hgroup{pointer-events:none;position:absolute;left:calc(var(--gutter) + 79px);top:var(--top);white-space:nowrap;transform:translate(calc(var(--p)*-35px),calc(var(--p)*53.4px));opacity:calc((1 - 2.5*var(--p))*var(--name));transition:--name .3s}
@media (width < 62rem){#top hgroup{--name:0}}
/* faded, never hidden: screen readers keep the heading */

#top nav{container-type:inline-size;position:absolute;right:var(--gutter);top:0;bottom:0;width:var(--n)}
#top nav ul{--gap:clamp(4px,12px + (100cqw - 252px)*.12,2rem);--pad:min(12px,var(--gap)/2);display:grid;grid-template-columns:repeat(4,minmax(max-content,1fr));gap:0 var(--gap);height:100%}
#top nav li{display:grid;align-items:end}
#top nav a{position:relative;z-index:1;display:flex;align-items:center;height:var(--strip);padding-bottom:0;font-size:clamp(.9375rem,4.6vw,1rem);line-height:24px;color:var(--text-color);text-decoration:none}
.go #top nav a{transition:color .25s}
#top .field span{transform:translateY(calc((1 - var(--p))*-12px))}
#top nav b{font-weight:400}
#top nav a:hover b{text-decoration:underline;text-underline-offset:.18em}
#top nav a[aria-current]{color:var(--content-background-color)}
#top .blk{position:absolute;inset:0 auto 0 0;background:var(--link-color);transform-origin:0 0}
.go #top .blk{transition:transform .45s var(--ease),width .45s var(--ease)}

/* Where the browser can, the scroll drives these directly, with no script. */
@supports (animation-timeline:scroll()){
  #top::after,#top .site-mark,#top hgroup,#top .field span,#top .field::before{animation:linear both;animation-timeline:scroll(root);animation-range:0px 88px}
  #top::after{animation-name:hd-line}#top .site-mark{animation-name:hd-mark}#top hgroup{animation-name:hd-name}#top .field span{animation-name:hd-word}#top .field::before{animation-name:hd-field}
}
@keyframes hd-line{from{opacity:0}to{opacity:1}}
@keyframes hd-mark{from{transform:translateY(calc(60px - var(--mk))) scale(var(--s0))}to{transform:translateY(53.65px) scale(.4833)}}
@keyframes hd-name{from{transform:none;opacity:var(--name)}40%,to{transform:translate(-14px,21.4px);opacity:0}}
@keyframes hd-word{from{transform:translateY(-12px)}to{transform:none}}
@keyframes hd-field{from{top:-88px}to{top:0}}

body > main{padding-top:clamp(2rem,7.4vw,4rem);outline:0}
@media (prefers-reduced-motion:reduce){#top *{transition:none!important}}
```
