# /hire/ as a run of articles, and the reading column

Status: approved by Jon and built 2026-12-31. It covers two entries from [ideas.md](../../ideas.md): making `/hire/` more visual, and the reading column decided 2026-11-08.

## Why

`/hire/` is a wall of text, and prices come up before any evidence. A visitor should see work and results first, then find the section that matches their situation. The page leans a little toward hiring managers. The capabilities deck has a different audience, so the two don't have to match.

The new layout should look like it belongs on the site and add little CSS. The post layout already does most of it: a title across the full width, reading on the right, and quiet details on the left. The reading column needs the same layout, so the two are built together, in two commits.

## Goals

- `/hire/` shows work and results before it describes engagements.
- Both changes reuse the `article` grid that posts use.
- Prose pages read in the same column as posts.

## Not doing

- Prices on the page.
- Matching the deck's three moments or its wording.
- Changing `/portfolio/`, `/portfolio/<list>/`, `/sides/`, `/wisdom/`, `/color/`, `/type/`, or `/ogimages/`.
- Jump links at the top of `/hire/`, beyond the one in the opening paragraph.

## Approaches considered

- **A. The deck on a page:** picture grid, numbers, logos, and three cards, then a section for each. It said everything twice.
- **B. Results first:** each client situation gets a result as its headline, a picture, and its engagements. Jon picked this one.
- **C. A short page** with engagements folded behind their names. It hid the text instead of cutting it.

B began as a custom 50/50 layout. Jon wanted it at home on the site, so it moved to the site's 1fr/2fr columns, and then to a run of articles like the blog index.

## Part 1: the reading column

A new layout, `src/_includes/layouts/page.njk`, sits on `base.njk` and wraps the content in the same `article` a post uses: `header` with the `h1`, `section` with the content, and a `footer` only when the page shows an updated date.

These pages move to it: `/about/`, `/now/`, `/colophon/`, `/changelog/`, `/friends/`, `/technologies/`, `/readme/`, and the 404 and 500 pages.

- **Title.** `base.njk` prints an `h1` for every `tags: page` page. The new layout prints its own inside the article, so `base.njk` needs to skip it there. A flag in the layout's front matter can do that.
- **Updated date.** `/about/`, `/now/`, `/colophon/`, and `/friends/` show "Updated Dec 30, 2026" in the left column, where a post has its date. It comes from the page's `date`, and a page opts in with front matter, because most of the other pages have a `date` they don't show. The typed-in versions come out of the text. On `/now/` and `/friends/`, the rest of that opening sentence stays.
- **End token.** An article and a `tags: page` `main` each draw one, so these pages would get two. The article's stays.
- **Anchor.** The Recommendations heading on `/about/` becomes `<h2 id="recommendations">Recommendations</h2>`, the way side project pages do it. Screenshots with and without it were identical at 1200px and 500px, in the old layout and the new one.

## Part 2: /hire/

`src/hire.md` stays markdown, with as much HTML as it needs and as little as is sensible (Jon, 2026-12-31): the `article`, `header`, `section`, and `footer` wrappers, the picture strip, and the definition lists. Prose, result headings, section pictures, captions, and quotes are markdown. It has seven articles:

| Title | Left column | Picture |
| --- | --- | --- |
| Hire me | – | Strip of four, full width under the title |
| Looking for direction on a new product? | Invoca | Sprint wall |
| Customers struggling with something you've shipped? | Belkin | Router boxes |
| Bringing customer research in-house? | Cayuse | Say/think/feel/do drawing |
| Need a design leader? | – | Three numbers |
| What it's like to work with me | – | – |
| Start with an email | – | – |

- **Headings.** Each article title is an `h1` in the display font, and the result under it is an `h2`. Several `h1`s is less tidy for screen readers, but it's what the blog index does, and it needs no new styles.
- **Picture strip.** Four squares in a row from 40rem up, and 2×2 below that. The pictures are decorative, so they get empty alt text.
- **Section pictures.** Cropped to 16:9 with the usual thin border, and captioned. The drawing is fitted whole on white instead of cropped.
- **Engagements.** `dl.portfolio-summary`, the role/team/result style from case studies.
- **Numbers.** The display font in ink. Red marks links here.
- **End token.** Only the last article shows one.
- **Lightbox.** Section pictures get it the way post figures do. The strip doesn't.

The strip, the crops, the numbers, and the end token are the only new CSS.

### Pictures

The strip crops with `object-fit: cover`, so it uses files already in `src/assets/images/` where it can:

- Router box: `2016/03/router-setup-start-here-card.jpg`, 1400×1046. The deck's picture was a crop of this one.
- Wemo app in a hand: `2022/12/devices_withhand.png`, 1028×764. It replaces the deck's plug, and it puts an app in a strip that was otherwise all devices.
- Velop node: `2022/12/SET_127.png`, 828×1472, positioned at `50% 59%` so the screen's text stays out of the crop.
- Insulin pump: a new 276px square crop of `2022/12/1_status.gif`. No larger version is on the site, and it will be a little soft on high-density screens. Finding a better one is a polishing task in ideas.md.

The section pictures:

- Sprint wall: a new 2080×1560 crop of page 17 of the concept sprint talk.
- Router boxes: `2016/03/router-setup-competitive-packouts.jpg`, used as is.
- Drawing: a new crop of page 21 of the discovery training.

New files go in the current `src/assets/images/YYYY/MM/` folder, under descriptive names.

### Copy

This is the approved text. Links are to pages on this site unless shown.

**Hire me**

> I lead design where a device and its software have to work as one. I work with companies that make hardware and software together, software teams building AI into their products, and the product development firms that design for both.
>
> I'm looking for a [full-time role](#leader) as Director of Product Design, or better, and I take on projects and part-time leadership while I look.

**Looking for direction on a new product?** (Invoca)

> A one-week concept sprint became a shipped AI agent
>
> *Planning the demo we showed to customers*
>
> Invoca had discussed an AI-powered SMS agent for months without settling what it should do. Five of the six customers in the sprint asked if it was shipping already. It shipped as the AI Messaging Agent. [See the sprint](/portfolio/what-even-is-a-concept-sprint/)

- Concept sprint: Your product, design, and engineering people go from a broad opportunity to one concept that customers have tried and executives have heard pitched. A week of prep, then an in-person week.
- Discovery study: I interview eight to 10 of your customers where they do the work, plus the people who sell, support, and build the product. You learn which problems to solve first, and for whom. Four or five weeks.

**Customers struggling with something you've shipped?** (Belkin)

> Router support calls fell about 70% after we redesigned setup
>
> *Comparing how routers came out of the box*
>
> In-home studies showed people losing instructions, mixing up cables, and getting stuck. We designed the box, the printed guide, and the software as one process, and attached each instruction to the part it describes. [See the router work](/portfolio/belkin-router-out-of-box/)

- Design research: I run usability tests, concept tests, and studies of how people use what you've shipped, then tell your team what to change and why. Length set by the study.
- Design and prototyping: I take one flow end to end – setup, alerts, onboarding, wherever people get stuck – and prototype it so customers can try it and engineers can build from it. About a week per flow.

**Bringing customer research in-house?** (Cayuse)

> Three sessions got a product team talking to customers
>
> *From the training: what people say, think, feel, and do*
>
> At Cayuse I trained product managers, tech leads, and designers to run discovery interviews, with homework to interview at least one customer. Customer contact went up across the team. [See the training](/2026/10/28/teaching-a-product-team-to-do-discovery/)

- Discovery interview training: I teach your product managers and designers to run discovery themselves, from the research question to findings that can change the plan. Four sessions.

**Need a design leader?** (`id="leader"`)

> I've led design for insulin pumps, routers, and smart-home devices
>
> 22+ years leading design teams / 18 patent families, US and European filings / 25+ person org I led at Belkin: UX, industrial design, and mechanical engineering
>
> I did that at Medtronic MiniMed, then at Belkin, Linksys, and Wemo. Since then I've led teams at Concentric Sky, Cayuse, and Invoca, and made design critique a standing practice on each. [My resume](https://misc.jonplummer.com/Jon-Plummer-resume.pdf) and [/about](/about/) have the details.

- Advising: If your team has designers and no design leader, I review work, run critiques, and help with roadmap decisions. About four hours a week, a quarter at a time.
- Fractional head of design: I lead your design team: I set direction, review work before it ships, coach the designers, and help you hire the full-time leader who takes over from me. One or two days a week, a quarter at a time.
- Full-time: I'm looking for a Director of Product Design role, or better, at a connected devices company that's close to its customers (or trying to get closer). Remote, nearby, or hybrid from Eugene, Oregon.

**What it's like to work with me**

> What sets Jon apart is his willingness to get hands dirty.

Danny Peck, Principal Software Engineer, Invoca

> He's a steady leader who stays even-keeled when things get tense, and genuinely cares about the people he leads and the customer experience.

Nick Burwell, Vice President of Architecture, Invoca

> Jon is an effective advocate for the end user and solving their challenges famously well for the benefit of brand and business alike.

Thorben Neu, Founder, Ritual Creative; worked with me at Belkin, Linksys, and Wemo

Each name sits on the last line of its quote, after an en dash, the way `/wisdom/` credits quotes (Jon, 2026-12-31).

There are more on [/about](/about/#recommendations).

**Start with an email**

> Write to [jon@jonplummer.com](mailto:jon@jonplummer.com?subject=Working%20together) with a line or two about the problem or the role.
>
> For a project or part-time work, we talk until I understand the work well enough to scope it. Then I send a proposal with the scope, what's out of scope, the price, and the dates. Projects are paid in installments tied to milestones, and the final deliverables are yours once they're paid for. Advising and fractional work are billed monthly.

"Final deliverables" is deliberate. It matches section 6 of the services agreement, where drafts, unused concepts, and working files stay with Jon.

### What leaves the page

The price table, travel costs, the promise to finish work if Jon takes a job, the LinkedIn link, the Medtronic prototyping and AI tools examples, and the links to Wemo, Linksys, Velop, the product trio, and two posts. Travel costs and the promise belong in proposals. Jon is fine with all of it leaving for now and plans to come back to the page, so the list is also in ideas.md. The old text is in git: `git show 36523ddd:src/hire.md`.

The title, search title, and meta description still fit, so they and the social card stay as they are.

## Checking it

- Screenshots of all nine reading-column pages and `/hire/` at desktop and phone widths, in light and dark.
- Before and after builds compared, to confirm the pages under "Not doing" didn't change.
- The 404 page's suggestions still work inside the article.
- A new test on the built pages: every `tags: page` page shows its title in exactly one `h1`. Both `base.njk` and `page.njk` can print a title, and the pages that stay full-width still need the one from `base.njk`, so a wrong or missing flag would show a title twice or not at all.
- `pnpm run test fast`, and `a11y` because of the headings.

## Left to the builder

- The names of the front matter fields for the title flag and the updated date.
- How the CSS picks out the last article for the end token, as long as the blog index keeps one per post.
