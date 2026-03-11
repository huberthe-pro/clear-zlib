import { rename } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Z-library domains/suffixes patterns (before file extension)
const ZLIB_PATTERNS = [
  /\s*\(z-library\.sk\)[.\s-_]*(?=\.\w+$)/i,
  /\s*\(1lib\.sk\)[.\s-_]*(?=\.\w+$)/i,
  /\s*\(z-lib\.sk\)[.\s-_]*(?=\.\w+$)/i,
  /\s*\(zlibrary\)[.\s-_]*(?=\.\w+$)/i,
  /\s*\(1library\)[.\s-_]*(?=\.\w+$)/i,
  /\s*\(z-lib\)[.\s-_]*(?=\.\w+$)/i,
  /\s*\(singlefile\)[.\s-_]*(?=\.\w+$)/i,
  // Multiple suffixes: bookname(z-library.sk, 1lib.sk, z-lib.sk).epub
  /\([z1-]*lib(?:rary)?\.?s?[ku]?,[^)]*\)[.\s-_]*(?=\.\w+$)/i,
];

/**
 * Clean a single filename by removing z-library suffixes
 * @param {string} filename - The original filename
 * @returns {string} - The cleaned filename
 */
export function cleanFilename(filename) {
  let cleaned = filename;

  for (const pattern of ZLIB_PATTERNS) {
    cleaned = cleaned.replace(pattern, '');
  }

  // Remove any trailing junk before extension (dots, spaces, hyphens, underscores)
  // This handles cases like: "Book (suffix) -.pdf" -> "Book.pdf"
  const extIndex = cleaned.lastIndexOf('.');
  if (extIndex > 0) {
    const base = cleaned.slice(0, extIndex);
    const ext = cleaned.slice(extIndex);
    const cleanedBase = base.replace(/[.\s-_]+$/, '');
    cleaned = cleanedBase + ext;
  }

  return cleaned;
}

/**
 * Clean a file path (keeps directory, only changes filename)
 * @param {string} filePath - The original file path
 * @returns {string} - The file path with cleaned filename
 */
export function cleanPath(filePath) {
  const parts = filePath.split(/[/\\]/);
  const filename = parts.pop();
  const cleanedFilename = cleanFilename(filename);
  return [...parts, cleanedFilename].join('/');
}

/**
 * Rename a file by cleaning its filename
 * @param {string} oldPath - The original file path
 * @returns {Promise<string>} - The new file path
 */
export async function cleanFile(oldPath) {
  const newPath = cleanPath(oldPath);

  if (oldPath === newPath) {
    return oldPath; // No change needed
  }

  await rename(oldPath, newPath);
  return newPath;
}
