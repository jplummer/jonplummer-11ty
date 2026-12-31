---
title: Technologies
description: Technologies and dependencies used to develop jonplummer.com, including Eleventy, Node.js, and testing tools.
date: "2025-11-15"
layout: layouts/page.njk
tags: page
permalink: /technologies/
ogImage: /assets/images/og/v2/technologies.png
---
- **[Eleventy (11ty)](https://www.11ty.dev/)**
  - Static site generator using Node.js
  - Dependencies:
    - **[@11ty/eleventy](https://www.npmjs.com/package/@11ty/eleventy)**: Core static site generator framework
  - Template engines:
    - **[Nunjucks (.njk)](https://mozilla.github.io/nunjucks/)**: Primary templating language with template inheritance, filters, and shortcodes
    - **[Markdown (.md)](https://www.markdownguide.org/)**: Content format for blog posts and pages
      - **[markdown-it](https://github.com/markdown-it/markdown-it)**: Markdown parser used by Eleventy for processing .md files (configured with HTML support, line breaks, and auto-linkification)
    - **HTML**: Of course
  - Data formats:
    - **[YAML (.yaml, .yml)](https://yaml.org/)**: Used for data files in `_data/` directory (e.g., `links.yaml`)
      - **[js-yaml](https://github.com/nodeca/js-yaml)**: YAML parser for processing .yaml and .yml data files
    - **JSON**: Supported data format (though YAML is preferred for new data files)
  - Plugins:
    - **[@11ty/eleventy-plugin-rss](https://www.npmjs.com/package/@11ty/eleventy-plugin-rss)**: Generates RSS/XML feeds from collections
    - **[@11ty/eleventy-plugin-syntaxhighlight](https://www.npmjs.com/package/@11ty/eleventy-plugin-syntaxhighlight)**: Adds syntax highlighting for code blocks
    - **[@11ty/eleventy-img](https://www.11ty.dev/docs/plugins/image/)**: Image optimization plugin that generates responsive images in multiple formats (WebP, JPEG) and sizes
  - Frontmatter parsing:
    - **[gray-matter](https://github.com/jonschlinkert/gray-matter)**: Parses YAML frontmatter in posts and pages (same parser Eleventy uses internally)
- **[Node.js](https://nodejs.org/)**
  - JavaScript runtime for running build scripts, test scripts, and deployment scripts
  - Package manager: **[pnpm](https://pnpm.io/)**
  - Module system: **CommonJS** (uses `require()` and `module.exports`)
  - Built-in modules used:
    - **[fs](https://nodejs.org/api/fs.html)**: File system operations
    - **[path](https://nodejs.org/api/path.html)**: Path manipulation utilities
    - **[child_process](https://nodejs.org/api/child_process.html)**: Executing shell commands (rsync, validation)
    - **[http](https://nodejs.org/api/http.html) / [https**](https://nodejs.org/api/https.html): HTTP client for link checking
    - **[url](https://nodejs.org/api/url.html)**: URL parsing and manipulation
    - **[crypto](https://nodejs.org/api/crypto.html)**: Hashing for file comparison
- **Date & Time Handling**
  - **[luxon](https://moment.github.io/luxon/)**: Modern date/time library used throughout the site for parsing, formatting, and manipulating dates (replaces Moment.js)
- **Testing & Validation**
  - **[puppeteer](https://pptr.dev/)**: Headless browser automation used for:
    - Accessibility testing (launches Chromium to test HTML files)
    - Open Graph image generation (renders HTML templates to PNG images)
  - **[axe-core](https://github.com/dequelabs/axe-core)**: Accessibility testing engine used by test-accessibility.js (analyzes HTML for WCAG compliance violations)
  - **[html-validate](https://html-validate.org/)**: Offline HTML5 validator used by test-html.js (validates HTML syntax, nesting, and attributes)
  - **[@xmldom/xmldom](https://github.com/xmldom/xmldom)**: XML DOM parser for RSS feed validation in test scripts
  - **[cspell](https://cspell.org/)**: Spell checker used by test-spell.js to validate spelling in markdown and YAML files
  - **[markdownlint-cli2](https://github.com/DavidAnson/markdownlint-cli2)**: Markdown linter used by test-markdown.js to validate markdown syntax and formatting
  - **[cheerio](https://cheerio.js.org/)**: Server-side HTML manipulation library used in transforms and test scripts for parsing and modifying HTML
  - **[stylelint](https://stylelint.io/)** + **[stylelint-config-standard](https://github.com/stylelint/stylelint-config-standard)**: Lints `src/**/*.css` for syntax and style consistency
  - **[apca-w3](https://github.com/Myndex/apca-w3)** + **[culori](https://culorijs.org/)**: Computes APCA contrast (Lc) for color tokens, in both sRGB and P3 gamuts, used by test-color-contrast.js
- **Fonts**
  - **[@fontsource-variable/libre-franklin](https://fontsource.org/fonts/libre-franklin)**, **[@fontsource-variable/big-shoulders](https://fontsource.org/fonts/big-shoulders)**, **[@fontsource-variable/archivo](https://fontsource.org/fonts/archivo)**, **[@fontsource-variable/public-sans](https://fontsource.org/fonts/public-sans)**, **[@fontsource-variable/source-sans-3](https://fontsource.org/fonts/source-sans-3)**, **[@fontsource-variable/ibm-plex-sans](https://fontsource.org/fonts/ibm-plex-sans)**: Self-hosted variable-weight WOFF2 fonts; Libre Franklin and Big Shoulders ship on the live site; Archivo, Public Sans, Source Sans 3, and IBM Plex Sans are exploratory on `/type/`
- **Deployment**
  - **[dotenv](https://github.com/motdotla/dotenv)**: Loads environment variables from .env file for deployment scripts
  - **[rsync](https://rsync.samba.org/)**: File synchronization for deployment (must be installed on system)
  - **SSH**: Secure shell access for remote deployment (must be configured)
- **Web Standards**
  - **HTML**: Output format for all generated pages
  - **RSS/XML**: RSS feed generation for blog posts and links
  - **CSS**: Styling (vanilla CSS with custom properties)

