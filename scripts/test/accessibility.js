#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const axeCore = require('axe-core');
const { findHtmlFiles } = require('../utils/file-utils');
const { createTestResult, addFile, addIssue, addWarning, addCustomSection } = require('../utils/test-results');
const { outputAndExit } = require('../utils/test-runner-helper');

// Pages this sweep deliberately does not audit, each with its reason — see
// docs/tests.md. A path ending in / skips everything under that folder.
const EXCLUDED_PATHS = [
  {
    path: 'assets/demos/plane-window/',
    reason: 'A replay of Plane Window\'s own display page. Accessibility work isn\'t planned for it.'
  },
  {
    path: 'assets/demos/data-dictionary/',
    reason: 'A captured prototype from Jon\'s work at Invoca. It won\'t be changed.'
  }
];

// _site-relative path of a built file, with Windows separators normalized
function siteRelativePath(file) {
  return path.relative('./_site', file).replace(/\\/g, '/');
}

function matchesExclusion(entry, relativePath) {
  return entry.path.endsWith('/') ? relativePath.startsWith(entry.path) : relativePath === entry.path;
}

function isExcluded(file) {
  const relativePath = siteRelativePath(file);
  return EXCLUDED_PATHS.some(entry => matchesExclusion(entry, relativePath));
}

// Format axe-core violations for display
function formatViolations(violations) {
  const issues = [];
  
  violations.forEach(violation => {
    const nodes = violation.nodes.map(node => {
      const target = node.target.join(' > ');
      const failureSummary = node.failureSummary ? node.failureSummary.trim() : '';
      return `${target}${failureSummary ? `: ${failureSummary}` : ''}`;
    });
    
    issues.push({
      id: violation.id,
      impact: violation.impact,
      description: violation.description,
      help: violation.help,
      helpUrl: violation.helpUrl,
      nodes: nodes,
      tags: violation.tags
    });
  });
  
  return issues;
}

function getChangedFiles() {
  const { getChangedFilesSinceHead } = require('../utils/test-helpers');
  return getChangedFilesSinceHead();
}

// Check if templates, layouts, or CSS changed (affects all pages)
function hasGlobalFilesChanged(changedFiles) {
  return changedFiles.some(file => {
    // Templates and layouts
    if (file.startsWith('src/_includes/') || file.startsWith('eleventy/')) {
      return true;
    }
    // CSS files
    if (file.startsWith('src/assets/css/') && file.endsWith('.css')) {
      return true;
    }
    // Configuration that affects all pages
    if (file === '.eleventy.js' || file.startsWith('eleventy/config/')) {
      return true;
    }
    return false;
  });
}

// Map changed source file to built HTML file(s)
// Returns array of relative paths from _site directory
function mapSourceToBuiltHtml(sourceFile) {
  const builtFiles = [];
  const normalizedPath = sourceFile.replace(/\\/g, '/');
  
  // Posts: src/posts/YYYY/YYYY-MM-DD-post-slug.md -> YYYY/MM/DD/post-slug/index.html
  // Posts are in year directories with date in filename
  if (normalizedPath.startsWith('src/posts/')) {
    const postMatch = normalizedPath.match(/src\/posts\/(\d{4})\/(\d{4})-(\d{2})-(\d{2})-([^/]+)\.md$/);
    if (postMatch) {
      const [, year, yearFromFilename, month, day, slug] = postMatch;
      // Use year from filename (should match directory, but filename is authoritative)
      builtFiles.push(`${yearFromFilename}/${month}/${day}/${slug}/index.html`);
    }
  }
  
  // Portfolio pieces: src/portfolio/YYYY-MM-DD-slug.md -> portfolio/slug/index.html
  const pieceMatch = normalizedPath.match(/^src\/portfolio\/\d{4}-\d{2}-\d{2}-([^/]+)\.md$/);
  if (pieceMatch) {
    builtFiles.push(`portfolio/${pieceMatch[1]}/index.html`);
  }

  // Other markdown files: src/about.md -> about/index.html
  if (normalizedPath.startsWith('src/') && normalizedPath.endsWith('.md') && !normalizedPath.startsWith('src/posts/') && !pieceMatch) {
    const relativePath = normalizedPath.replace(/^src\//, '').replace(/\.md$/, '');
    builtFiles.push(`${relativePath}/index.html`);
  }
  
  // Nunjucks templates: src/page.njk -> page/index.html
  if (normalizedPath.startsWith('src/') && normalizedPath.endsWith('.njk') && !normalizedPath.startsWith('src/_includes/')) {
    const relativePath = normalizedPath.replace(/^src\//, '').replace(/\.njk$/, '');
    // Skip if it's a layout or component
    if (!relativePath.startsWith('_includes/')) {
      builtFiles.push(`${relativePath}/index.html`);
      // Also check root index
      if (relativePath === 'index') {
        builtFiles.push('index.html');
      }
    }
  }
  
  return builtFiles;
}

// Get HTML files to test based on --changed flag
function getHtmlFilesToTest(useChanged, allHtmlFiles) {
  if (!useChanged) {
    return allHtmlFiles;
  }
  
  const changedFiles = getChangedFiles();
  
  if (changedFiles.length === 0) {
    return [];
  }
  
  // If templates/layouts/CSS changed, test all HTML files
  if (hasGlobalFilesChanged(changedFiles)) {
    return allHtmlFiles;
  }
  
  // Otherwise, map changed source files to built HTML files
  const htmlFilesToTest = new Set();
  const siteDir = path.resolve('./_site');
  
  for (const sourceFile of changedFiles) {
    const builtPaths = mapSourceToBuiltHtml(sourceFile);
    for (const builtPath of builtPaths) {
      const fullPath = path.join(siteDir, builtPath);
      if (fs.existsSync(fullPath)) {
        htmlFilesToTest.add(fullPath);
      }
    }
  }
  
  return Array.from(htmlFilesToTest);
}

// Process files in parallel with concurrency limit
async function processFilesInParallel(browser, htmlFiles, result, lightModeStats, darkModeStats, concurrency = 5) {
  let processedCount = 0;
  const totalFiles = htmlFiles.length;
  
  // Process files in batches
  for (let i = 0; i < htmlFiles.length; i += concurrency) {
    const batch = htmlFiles.slice(i, i + concurrency);
    
    // Process batch in parallel
    await Promise.all(batch.map(async (file) => {
      const relativePath = path.relative('./_site', file);
      
      // Skip redirect pages (they have minimal HTML and redirect immediately)
      const content = fs.readFileSync(file, 'utf8');
      if (content.includes('<title>Redirecting...</title>')) {
        processedCount++;
        process.stderr.write(`__TEST_PROGRESS__${processedCount}/${totalFiles}__`);
        return;
      }
      
      // Add file to result
      const fileObj = addFile(result, file, relativePath);
      
      try {
        // Test both modes in one page session (faster than two separate sessions)
        const { light: lightResults, dark: darkResults } = await testFileWithAxeBothModes(browser, file);
        const lightViolations = lightResults.violations || [];
        const lightIncomplete = lightResults.incomplete || [];
        const darkViolations = darkResults.violations || [];
        const darkIncomplete = darkResults.incomplete || [];
        
        // Add light mode violations as issues
        if (lightViolations.length > 0) {
          const formattedIssues = formatViolations(lightViolations);
          
          formattedIssues.forEach(issue => {
            // Build message with nodes info
            let message = `${issue.help} (${issue.impact} impact)`;
            if (issue.nodes.length > 0) {
              const nodeList = issue.nodes.slice(0, 3).join('; ');
              message += `: ${nodeList}`;
              if (issue.nodes.length > 3) {
                message += ` (and ${issue.nodes.length - 3} more)`;
              }
            }
            
            addIssue(fileObj, {
              type: 'accessibility-violation',
              message: message,
              ruleId: issue.id,
              impact: issue.impact,
              helpUrl: issue.helpUrl,
              description: issue.description,
              nodes: issue.nodes,
              tags: issue.tags
            });
          });
          
          lightModeStats.violations += lightViolations.length;
          lightModeStats.filesWithViolations++;
        }
        
        // Add light mode incomplete as warnings
        if (lightIncomplete.length > 0) {
          addWarning(fileObj, {
            type: 'accessibility-incomplete',
            message: `${lightIncomplete.length} incomplete check(s) (manual review needed)`,
            mode: 'light'
          });
          
          lightModeStats.incomplete += lightIncomplete.length;
        }
        
        // Add dark mode violations as issues
        if (darkViolations.length > 0) {
          const formattedIssues = formatViolations(darkViolations);
          
          formattedIssues.forEach(issue => {
            let message = `${issue.help} (${issue.impact} impact) [Dark mode]`;
            if (issue.nodes.length > 0) {
              const nodeList = issue.nodes.slice(0, 3).join('; ');
              message += `: ${nodeList}`;
              if (issue.nodes.length > 3) {
                message += ` (and ${issue.nodes.length - 3} more)`;
              }
            }
            
            addIssue(fileObj, {
              type: 'accessibility-violation',
              message: message,
              ruleId: issue.id,
              impact: issue.impact,
              helpUrl: issue.helpUrl,
              description: issue.description,
              nodes: issue.nodes,
              tags: issue.tags,
              mode: 'dark'
            });
          });
          
          darkModeStats.violations += darkViolations.length;
          darkModeStats.filesWithViolations++;
        }
        
        // Add dark mode incomplete as warnings
        if (darkIncomplete.length > 0) {
          addWarning(fileObj, {
            type: 'accessibility-incomplete',
            message: `${darkIncomplete.length} incomplete check(s) (manual review needed) [Dark mode]`,
            mode: 'dark'
          });
          
          darkModeStats.incomplete += darkIncomplete.length;
        }
        
      } catch (error) {
        addIssue(fileObj, {
          type: 'accessibility-error',
          message: `Error testing file: ${error.message}`
        });
      }
      
      processedCount++;
      process.stderr.write(`__TEST_PROGRESS__${processedCount}/${totalFiles}__`);
    }));
  }
}

// Test a single HTML file with axe-core in both light and dark modes
// Returns { light: results, dark: results }
async function testFileWithAxeBothModes(browser, filePath) {
  const page = await browser.newPage();
  
  try {
    // Set light mode preference first
    await page.emulateMediaFeatures([
      { name: 'prefers-color-scheme', value: 'light' }
    ]);
    
    // Load the HTML file
    // Use 'domcontentloaded' instead of 'networkidle0' for faster loads with static file:// URLs
    const fileUrl = `file://${path.resolve(filePath)}`;
    await page.goto(fileUrl, { waitUntil: 'domcontentloaded' });
    
    // Inject axe-core once
    await page.addScriptTag({ content: axeCore.source });
    
    // Test light mode (all rules except color-contrast)
    const lightResults = await page.evaluate(() => {
      return axe.run({
        rules: {
          'color-contrast': { enabled: false }  // Disabled - use separate color linting tool
        }
      });
    });
    
    // Switch to dark mode and wait a moment for styles to recompute
    await page.emulateMediaFeatures([
      { name: 'prefers-color-scheme', value: 'dark' }
    ]);
    
    // Small delay to ensure CSS custom properties are resolved (much faster than computing all styles)
    await new Promise(resolve => setTimeout(resolve, 50));
    
    // Test dark mode (all rules except color-contrast)
    const darkResults = await page.evaluate(() => {
      return axe.run({
        rules: {
          'color-contrast': { enabled: false }  // Disabled - use separate color linting tool
        }
      });
    });
    
    await page.close();
    
    return { light: lightResults, dark: darkResults };
  } catch (error) {
    await page.close();
    throw error;
  }
}

// Main accessibility validation using axe-core
async function validateAccessibility() {
  // Check if --changed flag is provided
  const args = process.argv.slice(2);
  const useChanged = args.includes('--changed');
  
  const siteDir = './_site';
  const { checkSiteDirectory } = require('../utils/test-helpers');
  checkSiteDirectory(siteDir);
  
  const foundHtmlFiles = findHtmlFiles(siteDir);
  const allHtmlFiles = foundHtmlFiles.filter(file => !isExcluded(file));
  const skippedPaths = foundHtmlFiles.filter(isExcluded).map(siteRelativePath).sort();
  
  // Get HTML files to test (all or filtered by --changed)
  const htmlFiles = getHtmlFilesToTest(useChanged, allHtmlFiles);
  
  if (htmlFiles.length === 0) {
    // Create empty result
    const result = createTestResult('a11y', 'Accessibility Validation');
    if (useChanged) {
      // Add a note that no files need testing
      addCustomSection(result, 'ℹ️  Note', {
        message: 'No HTML files need testing based on changed source files'
      });
    }
    outputAndExit(result);
    return;
  }
  
  // Create test result using result builder
  const result = createTestResult('accessibility', 'Accessibility Validation');
  
  // Track light/dark mode stats for custom sections
  const lightModeStats = {
    violations: 0,
    incomplete: 0,
    filesWithViolations: 0
  };
  const darkModeStats = {
    violations: 0,
    incomplete: 0,
    filesWithViolations: 0
  };
  
  // Launch browser
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  try {
    // Process files in parallel with concurrency limit of 8
    // Increased from 5 to 8 for better performance (can be tuned based on system)
    await processFilesInParallel(browser, htmlFiles, result, lightModeStats, darkModeStats, 8);
    
  } finally {
    await browser.close();
  }
  
  // Add custom sections for light/dark mode stats
  addCustomSection(result, '☀️  Light mode', {
    violations: lightModeStats.violations,
    filesWithViolations: lightModeStats.filesWithViolations,
    incomplete: lightModeStats.incomplete
  });
  
  addCustomSection(result, '🌙 Dark mode', {
    violations: darkModeStats.violations,
    filesWithViolations: darkModeStats.filesWithViolations,
    incomplete: darkModeStats.incomplete
  });
  
  // Name what was skipped, so an exclusion stays a decision rather than a silence
  if (EXCLUDED_PATHS.length > 0) {
    addCustomSection(result, '⏭️  Not audited', Object.fromEntries(
      EXCLUDED_PATHS.map(entry => {
        const pages = skippedPaths.filter(p => matchesExclusion(entry, p));
        const list = entry.path.endsWith('/') ? ` Skipped: ${pages.join(', ') || 'none'}.` : '';
        return [entry.path, `${entry.reason}${list}`];
      })
    ));
  }
  
  // JSON for the test runner, formatted text when run by hand; exits 1 on errors
  outputAndExit(result);
}

// Run validation
validateAccessibility().catch(error => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});
