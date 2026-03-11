#!/usr/bin/env node
import { cleanFile, cleanFilename, cleanPath } from '../src/index.js';
import { resolve, join, dirname } from 'node:path';
import { stat, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Parse args
const args = process.argv.slice(2);
const recursive = args.includes('-r') || args.includes('--recursive');
const verbose = args.includes('--verbose');
const targetArg = args.find(a => a && !a.startsWith('-') && a !== '-v' && a !== '-V');

// Spinner animation
const spinnerFrames = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
let spinnerInterval = null;
let currentLine = '';

function startSpinner(message) {
  let frame = 0;
  spinnerInterval = setInterval(() => {
    const frameStr = spinnerFrames[frame % spinnerFrames.length];
    process.stdout.write(`\r${frameStr} ${message}`);
    frame++;
  }, 80);
}

function stopSpinner() {
  if (spinnerInterval) {
    clearInterval(spinnerInterval);
    spinnerInterval = null;
  }
}

function clearLine() {
  process.stdout.write('\r' + ' '.repeat(currentLine.length + 10) + '\r');
}

function log(message) {
  clearLine();
  currentLine = message;
  console.log(message);
}

// Check -V before checking targetArg (since -V has no targetArg)
if (args.includes('-V')) {
  const pkg = await import('../package.json', { with: { type: 'json' } });
  console.log(pkg.default.version);
  process.exit(0);
}

// Check -v before checking targetArg (since -v has no targetArg)
if (args.includes('-v') || args.includes('--version')) {
  const pkg = await import('../package.json', { with: { type: 'json' } });
  console.log(`clear-zlib v${pkg.default.version}`);
  console.log(`Author: ${pkg.default.author}`);
  process.exit(0);
}

if (!targetArg || args.includes('-h') || args.includes('--help')) {
  console.log(`
clear-zlib - Clean z-library suffixes from ebook filenames

Usage:
  clear-zlib <file|directory>     Clean file(s) in place
  clear-zlib <filename>           Print cleaned filename only (dry-run)

Options:
  -h, --help                      Show this help message
  -v, --version                   Show version
  -V                              Show version number only
  -r, --recursive                 Process directories recursively
  --verbose                       Show detailed output (skipped files, etc.)

Examples:
  clear-zlib "Book (z-library.sk).pdf"     -> Rename to "Book.pdf"
  clear-zlib ./books/                      -> Clean all files in directory
  clear-zlib ./books/ -r                   -> Clean recursively
  `);
  process.exit(0);
}

const target = resolve(targetArg);

async function processDirectory(dir, isRecursive = false, isVerbose = false) {
  const entries = await readdir(dir, { withFileTypes: true });
  let processed = 0;
  let renamed = 0;
  let skipped = 0;

  for (const entry of entries) {
    const fullPath = join(dir, entry.name);

    if (entry.isDirectory() && isRecursive) {
      if (isVerbose) log(`📁 ${fullPath}`);
      const subResults = await processDirectory(fullPath, true, isVerbose);
      processed += subResults.processed;
      renamed += subResults.renamed;
      skipped += subResults.skipped;
    } else if (entry.isFile()) {
      processed++;
      const newPath = cleanPath(fullPath);
      if (fullPath !== newPath) {
        try {
          // Show processing animation
          const fileName = entry.name;
          if (fileName.length > 30) {
            startSpinner(fileName.slice(0, 30) + '...');
          } else {
            startSpinner(fileName);
          }

          await cleanFile(fullPath);
          stopSpinner();
          log(`✓ ${fileName} -> ${newPath.split('/').pop()}`);
          renamed++;
        } catch (err) {
          stopSpinner();
          console.error(`✗ Failed: ${fullPath} - ${err.message}`);
        }
      } else {
        skipped++;
        if (isVerbose) {
          log(`⊘ ${entry.name} (already clean)`);
        }
      }
    }
  }

  return { processed, renamed, skipped };
}

try {
  const stats = await stat(target);

  if (stats.isFile()) {
    const newPath = await cleanFile(target);
    if (target === newPath) {
      console.log(`✓ Already clean: ${target}`);
    } else {
      console.log(`✓ ${target} -> ${newPath}`);
    }
  } else if (stats.isDirectory()) {
    const results = await processDirectory(target, recursive, verbose);
    console.log(`\n✓ Done: ${results.renamed} renamed, ${results.skipped} skipped`);
  }
} catch (err) {
  stopSpinner();
  if (err.code === 'ENOENT') {
    const cleaned = cleanFilename(targetArg);
    console.log(cleaned);
  } else {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
