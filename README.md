# clear-zlib

> Clean up z-library suffixes from ebook filenames

A CLI tool to remove annoying suffixes like `(z-library.sk)`, `(1lib.sk)`, `(z-lib.sk)` from your downloaded ebook filenames.

## Problem

When downloading ebooks from z-library, filenames often come with unwanted suffixes:

```
Design.Patterns.(z-library.sk).pdf
JavaScript.The.Good.Parts.(1lib.sk).epub
Clean.Code.(z-lib.sk).mobi
```

This tool cleans them up automatically:

```
Design.Patterns.pdf
JavaScript.The.Good.Parts.epub
Clean.Code.mobi
```

## Installation

```bash
npm install -g clear-zlib
```

## Usage

### Rename a single file

```bash
clear-zlib "Book Name (z-library.sk).pdf"
# → Renames to: Book Name.pdf
```

### Process a directory

```bash
clear-zlib ./books/
# → Cleans all files in the directory
```

### Process recursively

```bash
clear-zlib ./books/ -r
# → Cleans all files in directory and subdirectories
```

### Verbose mode

```bash
clear-zlib ./books/ --verbose
# → Shows all processed files including skipped ones
```

### Dry-run (preview)

```bash
clear-zlib "Book Name (z-lib.sk).epub"
# → Prints: Book Name.epub (if file doesn't exist)
```

## Options

| Option | Description |
|--------|-------------|
| `-h, --help` | Show help message |
| `-v, --version` | Show version and author |
| `-V` | Show version number only |
| `-r, --recursive` | Process directories recursively |
| `--verbose` | Show detailed output (all files) |

## Supported Suffixes

- `(z-library.sk)`
- `(1lib.sk)`
- `(z-lib.sk)`
- `(zlibrary)`
- `(1library)`
- `(z-lib)`
- `(singlefile)`
- Multiple: `(z-library.sk, 1lib.sk, z-lib.sk)`

## Examples

```bash
# Single file
clear-zlib "Design Patterns (z-library.sk).pdf"

# Batch process
clear-zlib ~/Downloads/ebooks/

# Recursive with details
clear-zlib ~/Documents/books/ -r --verbose

# Check version
clear-zlib -v
```

## Development

```bash
# Run tests
npm test

# Local testing
npm link
clear-zlib "test (z-library.sk).pdf"
```

## Author

**@Anson Ho**

## License

MIT
