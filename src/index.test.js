import { describe, it } from 'node:test';
import assert from 'node:assert';
import { cleanFilename, cleanPath } from './index.js';

describe('cleanFilename', () => {
  it('removes (z-library.sk) suffix', () => {
    assert.strictEqual(cleanFilename('Book (z-library.sk).pdf'), 'Book.pdf');
  });

  it('removes (1lib.sk) suffix', () => {
    assert.strictEqual(cleanFilename('Book (1lib.sk).epub'), 'Book.epub');
  });

  it('removes (z-lib.sk) suffix', () => {
    assert.strictEqual(cleanFilename('Book (z-lib.sk).mobi'), 'Book.mobi');
  });

  it('removes (zlibrary) suffix', () => {
    assert.strictEqual(cleanFilename('Book (zlibrary).azw3'), 'Book.azw3');
  });

  it('removes (singlefile) suffix', () => {
    assert.strictEqual(cleanFilename('Book (singlefile).pdf'), 'Book.pdf');
  });

  it('removes trailing space before extension', () => {
    assert.strictEqual(cleanFilename('Book (z-library.sk) .pdf'), 'Book.pdf');
  });

  it('removes multiple trailing spaces before extension', () => {
    assert.strictEqual(cleanFilename('Book (zlibrary)  .epub'), 'Book.epub');
  });

  it('preserves filename without suffix', () => {
    assert.strictEqual(cleanFilename('Clean Book.pdf'), 'Clean Book.pdf');
  });

  it('handles filename with multiple dots', () => {
    assert.strictEqual(cleanFilename('My.Book.Name (1lib.sk).pdf'), 'My.Book.Name.pdf');
  });

  it('case insensitive matching', () => {
    assert.strictEqual(cleanFilename('Book (Z-LIBRARY.SK).pdf'), 'Book.pdf');
    assert.strictEqual(cleanFilename('Book (Z-Library.Sk).pdf'), 'Book.pdf');
  });

  it('handles hyphen before extension', () => {
    assert.strictEqual(cleanFilename('Book (z-library.sk) -.pdf'), 'Book.pdf');
  });

  it('handles underscore before extension', () => {
    assert.strictEqual(cleanFilename('Book (1lib.sk) _.pdf'), 'Book.pdf');
  });

  it('preserves file without extension', () => {
    assert.strictEqual(cleanFilename('README'), 'README');
  });

  it('handles complex filenames', () => {
    assert.strictEqual(cleanFilename('Design Patterns: Elements of Reusable Object-Oriented Software (z-library.sk).pdf'), 'Design Patterns: Elements of Reusable Object-Oriented Software.pdf');
  });

  it('removes multiple suffixes (z-library.sk, 1lib.sk, z-lib.sk)', () => {
    assert.strictEqual(cleanFilename('Book(z-library.sk, 1lib.sk, z-lib.sk).epub'), 'Book.epub');
  });

  it('removes two suffixes', () => {
    assert.strictEqual(cleanFilename('Book(z-library.sk, 1lib.sk).pdf'), 'Book.pdf');
  });

  it('removes suffixes without space before parentheses', () => {
    assert.strictEqual(cleanFilename('Book(1lib.sk, z-lib.sk).mobi'), 'Book.mobi');
  });
});

describe('cleanPath', () => {
  it('cleans filename in Unix path', () => {
    assert.strictEqual(cleanPath('/path/to/Book (z-library.sk).pdf'), '/path/to/Book.pdf');
  });

  it('cleans filename in Windows path', () => {
    assert.strictEqual(cleanPath('C:\\path\\to\\Book (1lib.sk).epub'), 'C:/path/to/Book.epub');
  });

  it('handles relative path', () => {
    assert.strictEqual(cleanPath('./books/Book (z-lib.sk).mobi'), './books/Book.mobi');
  });

  it('preserves path without suffix', () => {
    assert.strictEqual(cleanPath('/path/to/Clean Book.pdf'), '/path/to/Clean Book.pdf');
  });
});
