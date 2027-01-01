#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const { DateTime } = require('luxon');
const { validateDate, validateSlug, validateCoverPosition, validateCoverZoom, validateSideStatus } = require('../utils/validation-utils');
const { getChangedFilesSinceHead, getMarkdownFiles, readFile } = require('../utils/test-helpers');
const { parseFrontMatter, reconstructFile } = require('../utils/frontmatter-utils');
const { addFile, addIssue, addWarning, addGlobalIssue } = require('../utils/test-results');
const { runTest, checkChangedFlag } = require('../utils/test-runner-helper');

// Front matter parsing and file finding now use shared utilities

// Validation functions now use shared validation-utils
// Focuses on structure validation (YAML syntax, required fields, formats)
// SEO-specific checks (title/description length) are handled by seo-meta.js

/**
 * Tags may be a bare string (`tags: post`) or a YAML list.
 * @param {object} frontMatter
 * @param {string} tag
 * @returns {boolean}
 */
function hasTag(frontMatter, tag) {
  const tags = frontMatter.tags;
  if (tags == null) {
    return false;
  }
  if (Array.isArray(tags)) {
    return tags.includes(tag);
  }
  return tags === tag;
}

/**
 * Calendar day from a front-matter date string (date-only or ISO with time).
 * @param {string} dateValue
 * @returns {string|null} YYYY-MM-DD or null
 */
function calendarDayFromDateString(dateValue) {
  if (typeof dateValue !== 'string' || !dateValue) {
    return null;
  }
  const day = dateValue.includes('T') ? dateValue.split('T')[0] : dateValue;
  return /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : null;
}

const SITE_TIME_ZONE = 'America/Los_Angeles';

/**
 * The calendar day a post's URL will carry: the front-matter date read the way
 * eleventy/config/date-parsing.js reads it, then taken as a Pacific day (as
 * src/posts/posts.11tydata.js does). For a date-only value that is the text
 * itself. For a time with an offset it can differ from the text before the T:
 * "2026-03-10T02:00:00Z" is still March 9 in Pacific time.
 * @param {string} dateValue
 * @returns {string|null} YYYY-MM-DD or null
 */
function urlDayFromDateString(dateValue) {
  if (typeof dateValue !== 'string' || !dateValue) {
    return null;
  }
  const hasTimezone = dateValue.includes('T') && (dateValue.includes('Z') || /[+-]\d{2}:\d{2}$/.test(dateValue));
  const parsed = hasTimezone ? DateTime.fromISO(dateValue) : DateTime.fromISO(dateValue, { zone: SITE_TIME_ZONE });
  return parsed.isValid ? parsed.setZone(SITE_TIME_ZONE).toISODate() : null;
}

// Check for required fields
// Sentence-ending punctuation, optionally followed by a closing quote or parenthesis.
const DESCRIPTION_ENDS_SENTENCE = /[.!?…]["'”’)]?$/;

function validateRequiredFields(frontMatter, filePath) {
  const issues = [];
  const warnings = [];

  // Extract slug from directory path if not in front matter
  const fileNameCheck = validateFileName(filePath);
  const hasSlugInPath = fileNameCheck.valid && fileNameCheck.expectedSlug;
  const hasSlugInFrontMatter = frontMatter.slug;

  // Required fields - slug is only required if not provided by directory structure
  const portfolio = isPortfolioPath(filePath);
  if (portfolio && frontMatter.date) {
    issues.push('Date: portfolio pieces have no date. Their order comes from src/_data/portfolios.yaml');
  }
  const requiredFields = portfolio ? ['title'] : ['title', 'date'];
  for (const field of requiredFields) {
    if (!frontMatter[field]) {
      issues.push(`Missing required field: ${field}`);
    }
  }

  // Check slug - only require if not provided by directory structure
  if (!hasSlugInPath && !hasSlugInFrontMatter) {
    issues.push(`Missing required field: slug`);
  }

  // Validate individual fields
  if (frontMatter.title) {
    // Basic validation: must be a non-empty string
    if (typeof frontMatter.title !== 'string' || frontMatter.title.trim().length === 0) {
      issues.push(`Title: must be a non-empty string`);
    }
  }

  if (frontMatter.date) {
    // Unquoted YAML dates become JS Date objects; evening UTC clock faces can
    // disagree with the LA permalink day. Require a quoted string instead.
    if (frontMatter.date instanceof Date) {
      issues.push(
        'Date: must be a quoted string (e.g. "YYYY-MM-DD"), not an unquoted YAML timestamp'
      );
    } else if (typeof frontMatter.date === 'string') {
      const dateToValidate = calendarDayFromDateString(frontMatter.date);
      if (!dateToValidate) {
        issues.push('Date: must be YYYY-MM-DD or an ISO datetime string starting with YYYY-MM-DD');
      } else {
        const dateCheck = validateDate(dateToValidate);
        if (!dateCheck.valid) {
          issues.push(`Date: ${dateCheck.error}`);
        } else if (hasTag(frontMatter, 'post') && fileNameCheck.valid && fileNameCheck.expectedDate) {
          // Blog posts show the date next to a /YYYY/MM/DD/ URL, and the URL
          // takes its day from the front matter.
          const urlDay = urlDayFromDateString(frontMatter.date);
          if (urlDay !== fileNameCheck.expectedDate) {
            issues.push(
              `Date: the front matter gives ${urlDay} and the filename says ${fileNameCheck.expectedDate}. ` +
              `Rename the file to ${urlDay}-${fileNameCheck.expectedSlug}.md, or set date to "${fileNameCheck.expectedDate}". ` +
              'If this post is already live, set the date and leave the filename, which matches its URL'
            );
          }
        }
      }
    } else {
      issues.push('Date: must be a quoted string (e.g. "YYYY-MM-DD")');
    }
  }

  // Validate slug - check both front matter and directory path
  if (hasSlugInFrontMatter) {
    const slugCheck = validateSlug(frontMatter.slug);
    if (!slugCheck.valid) {
      issues.push(`Slug: ${slugCheck.error}`);
    }
  } else if (hasSlugInPath) {
    // Validate slug from directory path
    const slugCheck = validateSlug(fileNameCheck.expectedSlug);
    if (!slugCheck.valid) {
      issues.push(`Slug (from path): ${slugCheck.error}`);
    }
  }

  // Optional fields — SEO length is seo-meta.js; cover crop is below

  // A description shows in search results, link previews, and portfolio cards.
  // 86 WordPress-era excerpts stopped mid-sentence until 2026-11-08; warn on new ones.
  // `pnpm run new-post` starts a draft with an empty description; it must be
  // written, or the line deleted, before the draft line comes off.
  if (typeof frontMatter.description === 'string' && frontMatter.description.trim() === '') {
    issues.push('Description: is empty. Write one, or delete the line to use the title');
  } else if (typeof frontMatter.description === 'string' && !DESCRIPTION_ENDS_SENTENCE.test(frontMatter.description.trim())) {
    warnings.push('Description: should end a sentence (it may have been cut off)');
  }

  // Check for duplicate slugs
  if (frontMatter.slug) {
    const slug = frontMatter.slug;
    // This would need to be checked across all files - we'll do this separately
  }

  issues.push(...validateCoverCropFields(frontMatter));
  issues.push(...validateSummaryFields(frontMatter));

  return { issues, warnings };
}

/**
 * Optional `leadFigure` on posts: the site path of the figure image in the body that stands for
 * the post. Nothing renders it yet (OG experiment later), so the check is that it points at a
 * real file the post actually shows.
 */
function validateLeadFigure(frontMatter, body, srcRoot = './src') {
  const issues = [];
  const value = frontMatter.leadFigure;
  if (value === undefined) {
    return issues;
  }
  if (typeof value !== 'string' || !value.startsWith('/assets/images/')) {
    issues.push('leadFigure: must be a site path under /assets/images/');
    return issues;
  }
  if (!fs.existsSync(path.join(srcRoot, value))) {
    issues.push(`leadFigure: ${value} does not exist under src/`);
  }
  if (!(body || '').includes(`(${value})`) && !(body || '').includes(`"${value}"`)) {
    issues.push(`leadFigure: the post body doesn't show ${value}`);
  }
  return issues;
}

/**
 * Optional `role`, `team`, `result`, and `recognition` on portfolio pieces: the summary block at the top of a
 * case study. Each is one line of prose when present; leave a field off rather than empty.
 */
const SUMMARY_FIELDS = ['role', 'team', 'result', 'recognition'];
function validateSummaryFields(frontMatter) {
  const issues = [];
  for (const field of SUMMARY_FIELDS) {
    const value = frontMatter[field];
    if (value === undefined) {
      continue;
    }
    if (typeof value !== 'string' || value.trim() === '') {
      issues.push(`${field}: must be a non-empty string. Delete the line to leave it out`);
    } else if (value.includes('\n')) {
      issues.push(`${field}: must be one line`);
    }
  }
  return issues;
}

function validateCoverCropFields(frontMatter) {
  const issues = [];
  if (frontMatter.coverPosition !== undefined) {
    const check = validateCoverPosition(frontMatter.coverPosition);
    if (!check.valid) {
      issues.push(`coverPosition: ${check.error}`);
    }
  }
  if (frontMatter.coverZoom !== undefined) {
    const check = validateCoverZoom(frontMatter.coverZoom);
    if (!check.valid) {
      issues.push(`coverZoom: ${check.error}`);
    }
  }
  return issues;
}

/**
 * Top-level `src/*.md` templates (not under `posts/`).
 * Error pages omit `date` (same pattern as optional slug on posts from path).
 */
function validateRootSrcMarkdownFields(frontMatter, filePath) {
  const issues = [];
  const warnings = [];
  const base = path.basename(filePath);

  if (!frontMatter.title) {
    issues.push('Missing required field: title');
  } else if (typeof frontMatter.title !== 'string' || frontMatter.title.trim().length === 0) {
    issues.push('Title: must be a non-empty string');
  }

  const skipDate = base === '500.md' || base === '404.md';
  if (!skipDate) {
    if (!frontMatter.date) {
      issues.push('Missing required field: date');
    } else if (frontMatter.date instanceof Date) {
      issues.push(
        'Date: must be a quoted string (e.g. "YYYY-MM-DD"), not an unquoted YAML timestamp'
      );
    } else if (typeof frontMatter.date === 'string') {
      const dateToValidate = calendarDayFromDateString(frontMatter.date);
      if (!dateToValidate) {
        issues.push('Date: must be YYYY-MM-DD or an ISO datetime string starting with YYYY-MM-DD');
      } else {
        const dateCheck = validateDate(dateToValidate);
        if (!dateCheck.valid) {
          issues.push(`Date: ${dateCheck.error}`);
        }
      }
    } else {
      issues.push('Date: must be a quoted string (e.g. "YYYY-MM-DD")');
    }
  }

  issues.push(...validateCoverCropFields(frontMatter));

  return { issues, warnings };
}

function getAllRootSrcMarkdownPaths() {
  const srcDir = './src';
  if (!fs.existsSync(srcDir)) {
    return [];
  }
  return fs.readdirSync(srcDir)
    .filter(name => name.endsWith('.md'))
    .map(name => path.join(srcDir, name));
}

/**
 * Side projects under `src/sides/`. `status` is a controlled vocabulary so the
 * quiet uppercase label reads as a set across the cards; see SIDE_STATUSES.
 */
function validateSideFields(frontMatter) {
  const issues = [];
  if (frontMatter.status !== undefined) {
    const check = validateSideStatus(frontMatter.status);
    if (!check.valid) {
      issues.push(`status: ${check.error} (got "${frontMatter.status}")`);
    }
  }
  if (frontMatter.date !== undefined) {
    if (frontMatter.date instanceof Date) {
      issues.push(
        'Date: must be a quoted string (e.g. "YYYY-MM-DD"), not an unquoted YAML timestamp'
      );
    } else if (typeof frontMatter.date === 'string') {
      const dateToValidate = calendarDayFromDateString(frontMatter.date);
      if (!dateToValidate) {
        issues.push('Date: must be YYYY-MM-DD or an ISO datetime string starting with YYYY-MM-DD');
      } else {
        const dateCheck = validateDate(dateToValidate);
        if (!dateCheck.valid) {
          issues.push(`Date: ${dateCheck.error}`);
        }
      }
    } else {
      issues.push('Date: must be a quoted string (e.g. "YYYY-MM-DD")');
    }
  }
  issues.push(...validateCoverCropFields(frontMatter));
  return issues;
}

function getAllSideMarkdownPaths() {
  const sidesDir = './src/sides';
  if (!fs.existsSync(sidesDir)) {
    return [];
  }
  return fs.readdirSync(sidesDir)
    .filter(name => name.endsWith('.md'))
    .map(name => path.join(sidesDir, name));
}

function getChangedSideMarkdownPaths() {
  return getChangedFilesSinceHead()
    .filter(file => path.extname(file).toLowerCase() === '.md' && path.dirname(file) === 'src/sides')
    .filter(file => fs.existsSync(file));
}

function getChangedRootSrcMarkdownPaths() {
  return getChangedFilesSinceHead()
    .filter(file => path.extname(file).toLowerCase() === '.md' && path.dirname(file) === 'src')
    .filter(file => fs.existsSync(file));
}

// Blog posts in year folders, and portfolio pieces flat, with no dates.
// Pieces moved out of posts/ on 2026-11-08 so their URLs no longer carry a date.
const POSTS_DIR = './src/posts';
const PORTFOLIO_DIR = './src/portfolio';

function isPortfolioPath(filePath) {
  return !path.relative(PORTFOLIO_DIR, filePath).startsWith('..');
}

// Display path: posts relative to posts/ (as before), pieces as portfolio/<file>.
function contentRelativePath(filePath) {
  return isPortfolioPath(filePath) ? path.relative('./src', filePath) : path.relative(POSTS_DIR, filePath);
}

// Check file naming convention
function validateFileName(filePath) {
  const fileName = path.basename(filePath);

  // Posts: YYYY/YYYY-MM-DD-slug.md under posts/. Pieces: slug.md directly under portfolio.
  const portfolio = isPortfolioPath(filePath);
  const expectedPattern = portfolio ? /^(?!\d{4}-\d{2}-\d{2}-)[^\/]+\.md$/ : /^\d{4}\/\d{4}-\d{2}-\d{2}-[^\/]+\.md$/;
  const relativePath = path.relative(portfolio ? PORTFOLIO_DIR : POSTS_DIR, filePath);

  if (!expectedPattern.test(relativePath)) {
    const expected = portfolio ? 'portfolio/slug.md, with no date' : 'YYYY/YYYY-MM-DD-slug.md';
    return { valid: false, error: `File not in expected directory structure (${expected})` };
  }

  // Extract expected slug and calendar day from filename (remove .md extension)
  const fileNameWithoutExt = fileName.replace('.md', '');
  if (portfolio) {
    return { valid: true, expectedSlug: fileNameWithoutExt, expectedDate: null };
  }
  const slugMatch = fileNameWithoutExt.match(/^(\d{4}-\d{2}-\d{2})-(.+)$/);
  const expectedDate = slugMatch ? slugMatch[1] : null;
  const expectedSlug = slugMatch ? slugMatch[2] : null;

  return { valid: true, expectedSlug, expectedDate };
}

// Validate YAML data files
function validateYamlDataFiles(result) {
  const dataDir = './src/_data';
  if (!fs.existsSync(dataDir)) {
    return { valid: true };
  }

  const yamlFiles = fs.readdirSync(dataDir)
    .filter(file => file.endsWith('.yaml') || file.endsWith('.yml'))
    .map(file => path.join(dataDir, file));

  if (yamlFiles.length === 0) {
    return { valid: true };
  }

  for (const file of yamlFiles) {
    const relativePath = path.relative('./src', file);
    const content = fs.readFileSync(file, 'utf8');

    try {
      yaml.load(content);
      // Add file even if valid (so it's counted)
      addFile(result, file, relativePath);
    } catch (error) {
      const fileObj = addFile(result, file, relativePath);
      addIssue(fileObj, {
        type: 'yaml-syntax',
        message: `YAML syntax error: ${error.message}`
      });
      return { valid: false };
    }
  }

  return { valid: true };
}

function getChangedFiles() {
  return getChangedFilesSinceHead()
    .filter(file => path.extname(file).toLowerCase() === '.md' && (file.startsWith('src/posts/') || file.startsWith('src/portfolio/')))
    .filter(file => fs.existsSync(file));
}

/**
 * Guard against drift between this test and Eleventy: broken `## title:` plus
 * missing closing `---` must fail parse (same failure mode as `eleventy` build).
 */
function assertPostFrontmatterParserRegressionGuard() {
  const broken = [
    '---',
    '',
    '## title: Broken',
    'layout: layouts/single_post.njk',
    'date: "2025-11-20"',
    'tags: post',
    '',
    'Body',
    '',
  ].join('\n');
  const brokenResult = parseFrontMatter(broken);
  if (!brokenResult.error) {
    throw new Error(
      'frontmatter regression: expected parse failure for ## title: without closing --- (Eleventy would fail here)'
    );
  }
  const ok = [
    '---',
    'title: Ok',
    'layout: layouts/single_post.njk',
    'date: "2025-11-20"',
    'tags: post',
    '---',
    'Hello',
  ].join('\n');
  const okResult = parseFrontMatter(ok);
  if (okResult.error || !okResult.frontMatter || okResult.frontMatter.title !== 'Ok') {
    throw new Error('frontmatter regression: expected successful parse for well-formed post front matter');
  }

  // gray-matter caches parses by input text and returns the same object, so
  // parseFrontMatter() must hand back a copy: the OG generator sets ogImage on
  // what it gets, and a later parse of the same text must not see that.
  okResult.frontMatter.title = 'Edited by a caller';
  if (parseFrontMatter(ok).frontMatter.title !== 'Ok') {
    throw new Error('frontmatter regression: an edit to one parse result leaked into the next parse of the same text');
  }

  // Templates with ---js front matter can hold functions (eleventyComputed in
  // src/portfolio-copies.njk). The OG generator parses those files too, and a
  // parse error there stops the build.
  const withFunction = ['---js', '{ title: "Fn", eleventyComputed: { role: (data) => data.role } }', '---', 'Body', ''].join('\n');
  const fnResult = parseFrontMatter(withFunction);
  if (fnResult.error || typeof fnResult.frontMatter?.eleventyComputed?.role !== 'function') {
    throw new Error(`frontmatter regression: ---js front matter holding a function must parse (${fnResult.error || 'function lost'})`);
  }

  // Writing a file back (the OG generator adding ogImage) changes only the
  // front matter: the body, blank lines after the closing --- included, stays
  // byte for byte. The old regex parser swallowed those blank lines.
  const withGap = ['---', 'title: Gap', 'tags: post', '---', '', '', 'First paragraph.', ''].join('\n');
  const parsed = parseFrontMatter(withGap);
  const rewritten = reconstructFile(withGap, { ...parsed.frontMatter, ogImage: '/x.png' }, parsed.content);
  const reparsed = parseFrontMatter(rewritten);
  if (reparsed.content !== parsed.content || !rewritten.endsWith('---\n\n\nFirst paragraph.\n')) {
    throw new Error('frontmatter regression: writing front matter back changed the body');
  }
  if (reparsed.frontMatter.ogImage !== '/x.png' || reparsed.frontMatter.title !== 'Gap') {
    throw new Error('frontmatter regression: writing front matter back lost or changed a field');
  }
}

/**
 * Unquoted YAML timestamps and blog filename/date drift must fail field checks,
 * with the drift measured on the Pacific day the URL carries.
 * A portfolio piece has no date, in its filename or its front matter.
 */
function assertPostDateAuthoringRegressionGuard() {
  const samplePath = path.join('src', 'posts', '2025', '2025-11-20-example.md');

  const unquoted = validateRequiredFields(
    {
      title: 'Unquoted',
      date: new Date('2025-11-20T20:00:00.000Z'),
      tags: 'post'
    },
    samplePath
  );
  if (!unquoted.issues.some((msg) => msg.includes('quoted string'))) {
    throw new Error(
      'frontmatter regression: expected Date object (unquoted YAML timestamp) to fail date validation'
    );
  }

  const blogMismatch = validateRequiredFields(
    {
      title: 'Mismatch',
      date: '2025-11-21',
      tags: 'post'
    },
    samplePath
  );
  const mismatchMessage = blogMismatch.issues.find((msg) => msg.includes('the filename says'));
  if (!mismatchMessage) {
    throw new Error(
      'frontmatter regression: expected blog post date≠filename day to fail'
    );
  }
  if (!mismatchMessage.includes('Rename the file to 2025-11-21-example.md') || !mismatchMessage.includes('set date to "2025-11-20"')) {
    throw new Error(`frontmatter regression: the date mismatch message must give both exact fixes, got: ${mismatchMessage}`);
  }

  // The URL takes the Pacific day of the date. 02:00 UTC on Nov 21 is still
  // Nov 20 in Pacific time, so this post builds at /2025/11/20/ and matches
  // its filename, though the text before the T says the 21st.
  const utcEvening = validateRequiredFields(
    { title: 'UTC time', date: '2025-11-21T02:00:00Z', tags: 'post' },
    samplePath
  );
  if (utcEvening.issues.some((msg) => msg.includes('the filename says'))) {
    throw new Error('frontmatter regression: a date whose Pacific day matches the filename must pass');
  }
  // And the reverse: the text says the 20th, the URL would say the 19th.
  const utcEarly = validateRequiredFields(
    { title: 'UTC time', date: '2025-11-20T02:00:00Z', tags: 'post' },
    samplePath
  );
  if (!utcEarly.issues.some((msg) => msg.includes('the front matter gives 2025-11-19'))) {
    throw new Error('frontmatter regression: a date whose Pacific day differs from the filename must fail');
  }
  const pacificEvening = validateRequiredFields(
    { title: 'Pacific time', date: '2025-11-20T23:30:00-08:00', tags: 'post' },
    samplePath
  );
  if (pacificEvening.issues.some((msg) => msg.includes('the filename says'))) {
    throw new Error('frontmatter regression: a late-evening Pacific time on the filename day must pass');
  }

  const emptyDescription = validateRequiredFields(
    { title: 'No description yet', date: '2025-11-20', tags: 'post', description: '' },
    samplePath
  );
  if (!emptyDescription.issues.some((msg) => msg.includes('Description: is empty'))) {
    throw new Error('frontmatter regression: an empty description must fail');
  }
  const noDescription = validateRequiredFields(
    { title: 'No description line', date: '2025-11-20', tags: 'post' },
    samplePath
  );
  if (noDescription.issues.some((msg) => msg.includes('Description'))) {
    throw new Error('frontmatter regression: a post with no description line must pass (the title is used)');
  }

  const piecePath = path.join('src', 'portfolio', 'example.md');
  const undated = validateRequiredFields({ title: 'Piece', tags: 'portfolio' }, piecePath);
  if (undated.issues.length) {
    throw new Error(`frontmatter regression: an undated portfolio piece must pass, got: ${undated.issues.join('; ')}`);
  }
  const dated = validateRequiredFields({ title: 'Piece', date: '2024-01-01', tags: 'portfolio' }, piecePath);
  if (!dated.issues.some((msg) => msg.includes('portfolio pieces have no date'))) {
    throw new Error('frontmatter regression: a portfolio piece with a date must fail');
  }
  if (!validateFileName(piecePath).valid || validateFileName(path.join('src', 'portfolio', '2024-01-01-example.md')).valid) {
    throw new Error('frontmatter regression: a portfolio filename is slug.md, with no date');
  }

  if (validateSummaryFields({ role: 'Director of UX', team: 'Six designers', result: 'Shipped' }).length !== 0) {
    throw new Error('frontmatter regression: one-line role, team, and result must pass');
  }
  if (validateSummaryFields({ result: '' }).length === 0) {
    throw new Error('frontmatter regression: an empty result must fail');
  }
  if (validateSummaryFields({ team: 6 }).length === 0) {
    throw new Error('frontmatter regression: a non-string team must fail');
  }

  const figurePath = '/assets/images/og/v2/index.png'; // always generated, unlike any one post's figure
  const figureBody = `![](${figurePath})`;
  if (validateLeadFigure({ leadFigure: figurePath }, figureBody).length !== 0) {
    throw new Error('frontmatter regression: leadFigure naming a figure the post shows must pass');
  }
  if (validateLeadFigure({ leadFigure: figurePath }, 'no image here').length === 0) {
    throw new Error('frontmatter regression: leadFigure the body never shows must fail');
  }
  if (validateLeadFigure({ leadFigure: '/assets/images/missing.svg' }, '![](/assets/images/missing.svg)').length === 0) {
    throw new Error('frontmatter regression: leadFigure naming a missing file must fail');
  }
  if (validateLeadFigure({ leadFigure: '#three-horizons' }, figureBody).length === 0) {
    throw new Error('frontmatter regression: leadFigure that is not a site path must fail');
  }
}

// Main validation function
function validate(result, options) {
  const { useChanged } = options;

  assertPostFrontmatterParserRegressionGuard();
  assertPostDateAuthoringRegressionGuard();

  // Validate YAML data files first
  const yamlValidation = validateYamlDataFiles(result);

  if (!yamlValidation.valid) {
    // YAML validation failed - result already has issues, just return
    return;
  }

  for (const dir of [POSTS_DIR, PORTFOLIO_DIR]) {
    if (!fs.existsSync(dir)) {
      console.log(`❌ ${dir} directory not found`);
      process.exit(1);
    }
  }

  // Posts under `posts/`, plus top-level `src/*.md` (same scope as IndexNow static pages + `500.md`)
  let postMarkdownFiles;
  let rootMarkdownFiles;
  let sideMarkdownFiles;
  if (useChanged) {
    postMarkdownFiles = getChangedFiles();
    rootMarkdownFiles = getChangedRootSrcMarkdownPaths();
    sideMarkdownFiles = getChangedSideMarkdownPaths();
  } else {
    postMarkdownFiles = [...getMarkdownFiles(POSTS_DIR), ...getMarkdownFiles(PORTFOLIO_DIR)];
    rootMarkdownFiles = getAllRootSrcMarkdownPaths();
    sideMarkdownFiles = getAllSideMarkdownPaths();
  }

  const markdownFiles = postMarkdownFiles.filter(file => {
    const content = readFile(file);
    const { frontMatter, error } = parseFrontMatter(content);
    // Keep parse failures in the list so the main loop reports Eleventy-aligned errors
    if (error) {
      return true;
    }
    // Exclude files with draft: true in frontmatter
    return !(frontMatter && frontMatter.draft === true);
  });

  const slugMap = new Map();
  const duplicateSlugs = [];

  // First pass: validate individual files
  for (const file of markdownFiles) {
    const relativePath = contentRelativePath(file);
    const content = readFile(file);
    const { frontMatter, error } = parseFrontMatter(content);

    // Add file to result
    const fileObj = addFile(result, file, relativePath);

    if (error) {
      addIssue(fileObj, {
        type: 'frontmatter-parse',
        message: `Front matter parsing error: ${error}`
      });
      continue;
    }

    if (!frontMatter) {
      addIssue(fileObj, {
        type: 'frontmatter-missing',
        message: 'No front matter found'
      });
      continue;
    }

    // Pieces and posts each live in their own directory; the directory decides the URL.
    if (isPortfolioPath(file) && !hasTag(frontMatter, 'portfolio')) {
      addIssue(fileObj, { type: 'file-location', message: 'Files in src/portfolio/ must be tagged portfolio' });
    } else if (!isPortfolioPath(file) && hasTag(frontMatter, 'portfolio')) {
      addIssue(fileObj, { type: 'file-location', message: 'Portfolio pieces belong in src/portfolio/, which gives them /portfolio/<slug>/ URLs' });
    }

    // Validate file naming
    const fileNameCheck = validateFileName(file);
    if (!fileNameCheck.valid) {
      addIssue(fileObj, {
        type: 'file-naming',
        message: fileNameCheck.error
      });
    }
    
    // Validate required fields
    const fieldValidation = validateRequiredFields(frontMatter, file);
    fieldValidation.issues.push(...validateLeadFigure(frontMatter, parseFrontMatter(content).content));

    // Add issues
    fieldValidation.issues.forEach(issue => {
      addIssue(fileObj, {
        type: 'frontmatter-field',
        message: issue
      });
    });
    
    // Add warnings
    fieldValidation.warnings.forEach(warning => {
      addWarning(fileObj, {
        type: 'frontmatter-field',
        message: warning
      });
    });

    // Track slugs for duplicate checking (reuse fileNameCheck from above)
    const slugToTrack = frontMatter.slug || (fileNameCheck.valid ? fileNameCheck.expectedSlug : null);

    if (slugToTrack) {
      if (slugMap.has(slugToTrack)) {
        duplicateSlugs.push({
          slug: slugToTrack,
          files: [slugMap.get(slugToTrack), relativePath]
        });
      } else {
        slugMap.set(slugToTrack, relativePath);
      }
    }
  }

  const filteredRootMarkdownFiles = rootMarkdownFiles.filter(file => {
    const content = readFile(file);
    const { frontMatter, error } = parseFrontMatter(content);
    if (error) {
      return true;
    }
    return !(frontMatter && frontMatter.draft === true);
  });

  for (const file of filteredRootMarkdownFiles) {
    const relativePath = path.relative('./src', file);
    const content = readFile(file);
    const { frontMatter, error } = parseFrontMatter(content);

    const fileObj = addFile(result, file, relativePath);

    if (error) {
      addIssue(fileObj, {
        type: 'frontmatter-parse',
        message: `Front matter parsing error: ${error}`
      });
      continue;
    }

    if (!frontMatter) {
      addIssue(fileObj, {
        type: 'frontmatter-missing',
        message: 'No front matter found'
      });
      continue;
    }

    const fieldValidation = validateRootSrcMarkdownFields(frontMatter, file);

    fieldValidation.issues.forEach(issue => {
      addIssue(fileObj, {
        type: 'frontmatter-field',
        message: issue
      });
    });

    fieldValidation.warnings.forEach(warning => {
      addWarning(fileObj, {
        type: 'frontmatter-field',
        message: warning
      });
    });
  }

  for (const file of sideMarkdownFiles) {
    const relativePath = path.relative('./src', file);
    const content = readFile(file);
    const { frontMatter, error } = parseFrontMatter(content);

    const fileObj = addFile(result, file, relativePath);

    if (error) {
      addIssue(fileObj, {
        type: 'frontmatter-parse',
        message: `Front matter parsing error: ${error}`
      });
      continue;
    }

    if (!frontMatter) {
      addIssue(fileObj, {
        type: 'frontmatter-missing',
        message: 'No front matter found'
      });
      continue;
    }

    validateSideFields(frontMatter).forEach(issue => {
      addIssue(fileObj, {
        type: 'frontmatter-field',
        message: issue
      });
    });
  }

  // Add duplicate slugs as global issues
  duplicateSlugs.forEach(dup => {
    addGlobalIssue(result, {
      type: 'duplicate-slug',
      message: `Duplicate slug "${dup.slug}"`,
      files: dup.files
    });
  });
}

// Run test with helper
runTest({
  testType: 'frontmatter',
  testName: 'Frontmatter',
  requiresSite: false,
  validateFn: validate,
  getChangedFilesFn: checkChangedFlag() ? getChangedFiles : null
});
