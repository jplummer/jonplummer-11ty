#!/usr/bin/env node

const path = require('path');
const fs = require('fs');
const { extractMetaTags, extractHeadings } = require('../utils/html-utils');
const { validateTitle: validateTitleUtil, validateMetaDescription: validateMetaDescriptionUtil } = require('../utils/validation-utils');
const { checkSiteDirectory, getChangedFilesSinceHead, getHtmlFiles, getRelativePath, readFile } = require('../utils/test-helpers');
const { addFile, addIssue, addWarning, addGlobalIssue } = require('../utils/test-results');
const { runTest, checkChangedFlag } = require('../utils/test-runner-helper');
const { findSourceFile, isRedirectPage } = require('../utils/source-file-utils');

function getChangedFiles() {
  return getChangedFilesSinceHead();
}

// Check if any markdown files changed (links.yaml changes don't affect page SEO)
function hasMarkdownFilesChanged() {
  const changedFiles = getChangedFiles();
  return changedFiles.some(file => {
    const ext = path.extname(file).toLowerCase();
    return ext === '.md' && file.startsWith('src/');
  });
}

// Get changed markdown files as absolute paths
function getChangedMarkdownFiles() {
  const changedFiles = getChangedFiles();
  return changedFiles
    .filter(file => {
      const ext = path.extname(file).toLowerCase();
      return ext === '.md' && file.startsWith('src/');
    })
    .map(file => path.resolve(process.cwd(), file))
    .filter(file => fs.existsSync(file));
}

// Titles to exclude from "too short" validation.
//
// The six path-style page titles that used to live here - '/about', '/now' and
// friends - are gone: those pages carry real names now. That list had already
// drifted, which is part of why the convention went. '/colophon' and '/friends'
// were never added and warned on every run. Prefer lengthening a title to
// adding an entry here.
const EXCLUDED_SHORT_TITLES = [
  'Goal Manager identity (2001)',
  'CareLink Pro main interface',
  'Linksys app revitalization',
  'Velop whole-home WiFi system'
];

// Validate title (adapts validation-utils format to array of issues)
function validateTitle(title) {
  const issues = [];
  
  if (!title) {
    issues.push('Missing title tag');
    return issues;
  }
  
  // Use default relaxed limits from validation-utils (10-200 characters, warnings only, not errors)
  const result = validateTitleUtil(title);
  if (!result.valid) {
    // Skip "too short" warning for excluded titles
    if (result.error && result.error.includes('too short') && EXCLUDED_SHORT_TITLES.includes(title)) {
      // Don't add the "too short" issue for excluded titles
    } else {
      issues.push(result.error);
    }
  }
  
  // Additional check for separators
  if (title.includes('|') && title.split('|').length > 3) {
    issues.push('Title has too many separators (|)');
  }
  
  return issues;
}

// Validate meta description (adapts validation-utils format to array of issues)
// Uses relaxed limits (20-300 characters) - warnings only, not errors
function validateMetaDescription(description) {
  const issues = [];
  
  if (!description) {
    // Missing description is ERROR here (not WARNING) because:
    // - This is final output validation - critical for SEO
    // - frontmatter.js already warned about this in source
    // - Missing meta description significantly impacts SEO
    issues.push('Missing meta description');
    return issues;
  }
  
  // Use default relaxed limits from validation-utils (20-300 characters, warnings only, not errors)
  const result = validateMetaDescriptionUtil(description);
  if (!result.valid) {
    issues.push(result.error);
  }
  
  // Additional check for unescaped quotes
  // Check the raw HTML, not the parsed value, since parsed values unescape entities
  // We need to check the actual HTML source to see if quotes are properly escaped
  // This check is done in the main validation loop where we have access to raw HTML
  
  return issues;
}

// Validate Open Graph tags
function validateOpenGraph(ogTags) {
  const issues = [];
  const required = ['title', 'description', 'type'];
  const recommended = ['image', 'url'];
  
  // Check required tags
  for (const tag of required) {
    if (!ogTags[tag]) {
      issues.push(`Missing required Open Graph tag: og:${tag}`);
    }
  }
  
  // Check recommended tags
  for (const tag of recommended) {
    if (!ogTags[tag]) {
      issues.push(`Missing recommended Open Graph tag: og:${tag}`);
    }
  }
  
  // Validate specific tags
  if (ogTags.title && ogTags.title.length > 95) {
    issues.push('Open Graph title too long (should be ≤95 characters)');
  }
  
  if (ogTags.description && ogTags.description.length > 200) {
    issues.push('Open Graph description too long (should be ≤200 characters)');
  }
  
  if (ogTags.image && !ogTags.image.startsWith('http')) {
    issues.push('Open Graph image should be absolute URL');
  }
  
  if (ogTags.type && !['website', 'article'].includes(ogTags.type)) {
    issues.push('Open Graph type should be "website" or "article"');
  }
  
  return issues;
}

// Validate heading structure
function validateHeadings(headings) {
  const issues = [];
  
  if (headings.length === 0) {
    issues.push('No headings found');
    return issues;
  }
  
  // Check for H1
  const h1Count = headings.filter(h => h.level === 1).length;
  if (h1Count === 0) {
    issues.push('No H1 heading found');
  }
  // Note: Multiple H1 headings check disabled - this is acceptable for some site structures
  
  // Check heading hierarchy
  let lastLevel = 0;
  for (const heading of headings) {
    if (heading.level > lastLevel + 1) {
      issues.push(`Heading hierarchy skip: H${lastLevel} → H${heading.level}`);
    }
    lastLevel = heading.level;
  }
  
  // Check for empty headings
  const emptyHeadings = headings.filter(h => h.text.length === 0);
  if (emptyHeadings.length > 0) {
    issues.push(`${emptyHeadings.length} empty heading(s) found`);
  }
  
  return issues;
}

// Check for duplicate titles
function checkDuplicateTitles(files) {
  const titleMap = new Map();
  const duplicates = [];
  
  for (const file of files) {
    const content = readFile(file);
    // Skip redirect pages, and noindex pages: no search result shows their titles,
    // and a portfolio list's copies share their originals' titles on purpose
    if (isRedirectPage(content) || /<meta name="robots" content="[^"]*\bnoindex\b/.test(content)) {
      continue;
    }
    
    const metaTags = extractMetaTags(content);
    
    if (metaTags.title) {
      if (titleMap.has(metaTags.title)) {
        duplicates.push({
          title: metaTags.title,
          files: [titleMap.get(metaTags.title), getRelativePath(file)]
        });
      } else {
        titleMap.set(metaTags.title, getRelativePath(file));
      }
    }
  }
  
  return duplicates;
}

// worksFor means a current employer. It is allowed once about.md no longer says
// he is looking. While that sentence is on the page, the schema must not name one.
function checkPersonSchema(result) {
  const aboutPath = path.resolve(process.cwd(), 'src/about.md');
  const aboutBody = fs.readFileSync(aboutPath, 'utf8').replace(/^---[\s\S]*?---/, '');
  const looking = aboutBody.includes("I'm looking for my next role");
  if (!looking) {
    return;
  }

  const schemaPath = path.resolve(process.cwd(), 'src/_includes/schema/person.njk');
  const schema = fs.readFileSync(schemaPath, 'utf8');
  if (!/"worksFor"\s*:/.test(schema)) {
    return;
  }

  const fileObj = addFile(result, schemaPath, 'src/_includes/schema/person.njk');
  addIssue(fileObj, {
    type: 'person-schema',
    message: 'Person schema includes worksFor while about.md still says "I\'m looking for my next role." worksFor is a current employer. When there is one, name them in the schema and take that sentence off the about page in the same change.'
  });
}

// sitemap.njk writes URLs from several loops. A page that lands in two of them
// gets listed twice, so every <loc> must be unique.
function checkSitemapDuplicates(result) {
  const sitemapPath = path.resolve(process.cwd(), '_site/sitemap.xml');
  if (!fs.existsSync(sitemapPath)) {
    return;
  }
  const locs = [...readFile(sitemapPath).matchAll(/<loc>([^<]*)<\/loc>/g)].map(m => m[1]);
  const seen = new Set();
  const duplicates = new Set();
  for (const loc of locs) {
    if (seen.has(loc)) {
      duplicates.add(loc);
    }
    seen.add(loc);
  }
  for (const loc of duplicates) {
    addGlobalIssue(result, {
      type: 'sitemap-duplicate',
      message: `sitemap.xml lists ${loc} more than once`,
      files: ['sitemap.xml']
    });
  }
}

// Portfolio pieces have no dates, so a lastmod for one would be made up: Eleventy
// falls back to the file's creation date.
function checkPortfolioLastmod(result) {
  const sitemapPath = path.resolve(process.cwd(), '_site/sitemap.xml');
  if (!fs.existsSync(sitemapPath)) {
    return;
  }
  const dated = readFile(sitemapPath).split('<url>')
    .filter((entry) => /<loc>[^<]*\/portfolio\//.test(entry) && entry.includes('<lastmod>'))
    .map((entry) => entry.match(/<loc>([^<]*)/)[1]);
  if (dated.length) {
    addGlobalIssue(result, {
      type: 'sitemap-portfolio-lastmod',
      message: `${dated.length} portfolio pages have a lastmod in sitemap.xml, but they have no dates (first: ${dated[0]})`,
      files: ['sitemap.xml']
    });
  }
}

// A page marked noindex (front matter `noindex: true`) must stay out of the
// sitemap. Both come from the one flag; this catches them drifting apart.
function checkNoindexNotInSitemap(result) {
  const sitemapPath = path.resolve(process.cwd(), '_site/sitemap.xml');
  if (!fs.existsSync(sitemapPath)) {
    return;
  }
  const locs = new Set(
    [...readFile(sitemapPath).matchAll(/<loc>([^<]*)<\/loc>/g)].map(m => new URL(m[1]).pathname)
  );
  for (const file of getHtmlFiles()) {
    if (!/<meta name="robots" content="[^"]*\bnoindex\b/.test(readFile(file))) {
      continue;
    }
    const relativePath = getRelativePath(file);
    const url = '/' + relativePath.replace(/(^|\/)index\.html$/, '$1');
    if (locs.has(url)) {
      addGlobalIssue(result, {
        type: 'sitemap-noindex',
        message: `${url} is marked noindex but sitemap.xml lists it`,
        files: ['sitemap.xml', relativePath]
      });
    }
  }
}

// Structured data is hand-written JSON inside Nunjucks templates, where one
// trailing comma breaks it with no build error. Every JSON-LD block must parse.
function checkJsonLd(content, fileObj) {
  const blocks = content.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g);
  for (const [, body] of blocks) {
    try {
      JSON.parse(body);
    } catch (err) {
      addIssue(fileObj, {
        type: 'json-ld-invalid',
        message: `JSON-LD block does not parse: ${err.message}`
      });
    }
  }
}

// Every Person node in the site's JSON-LD carries the @id of the Person block
// on /about/, so search and AI engines read posts, case studies, and the
// homepage as one author. Portfolio pages need a CreativeWork block: the
// portfolio moved to /portfolio/<slug>/ on 2026-11-08 and went without
// structured data until 2026-11-18, because no branch of head/schema.njk matched.
function jsonLdBlocks(content) {
  const out = [];
  for (const [, body] of content.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { out.push(JSON.parse(body)); } catch { /* checkJsonLd reports it */ }
  }
  return out;
}

function personNodes(node, found = []) {
  if (Array.isArray(node)) { node.forEach(n => personNodes(n, found)); return found; }
  if (node && typeof node === 'object') {
    if (node['@type'] === 'Person') found.push(node);
    Object.values(node).forEach(v => personNodes(v, found));
  }
  return found;
}

function checkSchemaLinks(result) {
  const files = getHtmlFiles();
  const about = files.find(f => getRelativePath(f) === 'about/index.html');
  if (!about) return;
  const aboutPerson = personNodes(jsonLdBlocks(readFile(about)))[0];
  const personId = aboutPerson && aboutPerson['@id'];
  if (!personId) {
    addGlobalIssue(result, {
      type: 'json-ld-person-id',
      message: 'The Person block on /about/ has no @id for other pages to point to',
      files: ['about/index.html']
    });
    return;
  }
  const unlinked = [];
  const noCreativeWork = [];
  for (const file of files) {
    const rel = getRelativePath(file);
    if (rel.startsWith('assets/demos/')) continue;
    const content = readFile(file);
    const blocks = jsonLdBlocks(content);
    if (personNodes(blocks).some(n => n['@id'] !== personId)) unlinked.push(rel);
    // A portfolio piece is a page built from src/portfolio/, which leaves out
    // listing pages such as /portfolio/all/.
    const source = /^portfolio\/[^/]+\/index\.html$/.test(rel) && findSourceFile(rel);
    if (source && source.includes(`${path.sep}src${path.sep}portfolio${path.sep}`) &&
        !isRedirectPage(content) &&
        !blocks.some(b => b['@type'] === 'CreativeWork')) noCreativeWork.push(rel);
  }
  if (unlinked.length) {
    addGlobalIssue(result, {
      type: 'json-ld-person-unlinked',
      message: `Person node without "@id": "${personId}"`,
      files: unlinked
    });
  }
  if (noCreativeWork.length) {
    addGlobalIssue(result, {
      type: 'json-ld-portfolio-missing',
      message: 'Portfolio page has no CreativeWork JSON-LD block',
      files: noCreativeWork
    });
  }
}

// Main SEO validation
function validate(result, options) {
  const { useChanged } = options;

  checkPersonSchema(result);
  checkSitemapDuplicates(result);
  checkPortfolioLastmod(result);
  checkNoindexNotInSitemap(result);
  checkSchemaLinks(result);

  let htmlFiles = getHtmlFiles();
  
  // Filter HTML files to only those whose source files changed (when using --changed flag)
  if (useChanged) {
    const changedMarkdownFiles = getChangedMarkdownFiles();
    const changedMarkdownFilesSet = new Set(changedMarkdownFiles);
    
    htmlFiles = htmlFiles.filter(htmlFile => {
      const relativePath = getRelativePath(htmlFile);
      const sourceFile = findSourceFile(relativePath);
      
      // Only include files whose source files we can find AND are in the changed files list
      // If we can't find the source file, exclude it (we don't know if it changed)
      return sourceFile && changedMarkdownFilesSet.has(sourceFile);
    });
    
    if (htmlFiles.length === 0) {
      // No HTML files to check - result is already empty, just return
      return;
    }
  }
  
  // Check for duplicate titles (only among files being checked)
  const duplicateTitles = checkDuplicateTitles(htmlFiles);
  duplicateTitles.forEach(dup => {
    addGlobalIssue(result, {
      type: 'duplicate-title',
      message: `Duplicate title "${dup.title}"`,
      files: dup.files
    });
  });
  
  // Validate each file
  for (const file of htmlFiles) {
    const relativePath = getRelativePath(file);
    const content = readFile(file);
    const metaTags = extractMetaTags(content);
    const headings = extractHeadings(content);
    const isRedirect = isRedirectPage(content);
    
    // Error pages (skip SEO checks); lab URLs /type /color /ogimages match /changelog /technologies
    const isErrorPage =
                          relativePath === '404.html' ||
                          relativePath === '500.html';
    const isPassthroughDemo = relativePath.startsWith('assets/demos/');
    const isPaginationPage = relativePath.match(/^page\/\d+\//) || relativePath.startsWith('page/');
    
    if (isPassthroughDemo) {
      continue;
    }
    
    // Add file to result
    const fileObj = addFile(result, file, relativePath);

    // JSON-LD must parse (always checked)
    checkJsonLd(content, fileObj);
    
    // Basic title check (always required, but length validation skipped for redirects)
    if (!metaTags.title) {
      addIssue(fileObj, {
        type: 'title-missing',
        message: 'Missing title tag'
      });
    } else if (!isRedirect && !isPaginationPage && !isErrorPage) {
      // Full title validation only for non-redirect, non-pagination, non-error pages
      const titleIssues = validateTitle(metaTags.title);
      titleIssues.forEach(issue => {
        // Length issues are warnings, missing title is already handled above as error
        if (issue.includes('too short') || issue.includes('too long') || issue.includes('separators')) {
          addWarning(fileObj, {
            type: 'title-length',
            message: issue
          });
        } else {
          addIssue(fileObj, {
            type: 'title-validation',
            message: issue
          });
        }
      });
    }
    
    // Meta description validation (skipped for redirects, pagination, and error pages)
    if (!isRedirect && !isPaginationPage && !isErrorPage) {
      const descIssues = validateMetaDescription(metaTags.description);
      
      // Check for unescaped quotes in raw HTML
      const rawDescMatch = content.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i);
      if (rawDescMatch && rawDescMatch[1]) {
        const rawDesc = rawDescMatch[1];
        if (rawDesc.includes('"') && !rawDesc.includes('&quot;') && !rawDesc.includes('&#34;')) {
          descIssues.push('Meta description contains unescaped quotes');
        }
      }
      
      descIssues.forEach(issue => {
        // Length issues are warnings, missing/unescaped are errors
        if (issue.includes('too short') || issue.includes('too long')) {
          addWarning(fileObj, {
            type: 'meta-description-length',
            message: issue
          });
        } else {
          addIssue(fileObj, {
            type: 'meta-description',
            message: issue
          });
        }
      });
    }
    
    // Open Graph validation (skipped for redirects, pagination, and error pages)
    if (!isRedirect && !isPaginationPage && !isErrorPage) {
      const ogIssues = validateOpenGraph(metaTags.og);
      ogIssues.forEach(issue => {
        addWarning(fileObj, {
          type: 'open-graph',
          message: issue
        });
      });
    }
    
    // Heading validation (skipped for redirects and error pages)
    if (!isRedirect && !isErrorPage) {
      const headingIssues = validateHeadings(headings);
      headingIssues.forEach(issue => {
        addIssue(fileObj, {
          type: 'headings',
          message: issue
        });
      });
    }
    
    // Only the blog's older pages (/page/N/) take the generated "Page N of" description
    if (/^Page \d+ of /.test(metaTags.description || '') && !relativePath.startsWith('page/')) {
      addIssue(fileObj, {
        type: 'description-blog-page',
        message: `Has an older blog page's description: "${metaTags.description.slice(0, 40)}…"`
      });
    }

    // Check for missing canonical URL (always checked)
    if (!metaTags.canonical) {
      addWarning(fileObj, {
        type: 'canonical-missing',
        message: 'Missing canonical URL'
      });
    }
    
    // Check for missing language attribute (always checked)
    if (!metaTags.lang) {
      addWarning(fileObj, {
        type: 'lang-missing',
        message: 'Missing language attribute on <html> tag'
      });
    }
  }
}

// Run test with helper
runTest({
  testType: 'seo',
  testName: 'SEO Validation',
  requiresSite: true,
  validateFn: validate,
  shouldSkipFn: () => {
    if (!checkChangedFlag()) {
      return false;
    }
    const schemaChanged = getChangedFiles().some(file =>
      file.replace(/\\/g, '/').includes('src/_includes/schema/')
    );
    return !hasMarkdownFilesChanged() && !schemaChanged;
  },
  skipMessage: '✅ No markdown or person-schema files changed for SEO check (links.yaml changes don\'t affect page SEO)'
});
