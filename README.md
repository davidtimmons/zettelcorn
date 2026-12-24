# Zettelcorn

CLI utilities for managing your Zettelkasten knowledge base.

- [x] Compatible with Linux
- [x] Compatible with Windows
- [ ] Not tested with macOS but [_should_ work](https://github.com/davidtimmons/zettelcorn/issues/1)

![Zettelcorn](./media/promo.png)

## [⬑](#zettelcorn) Table of Contents

1. [Overview](#-overview)
1. [Install](#-install)
1. [Documentation](#-documentation)
1. [Develop](#-develop)
1. [Contribute](#-contribute)
1. [Credits](#-credits)
1. [License](#-license)

## [🠕](#-table-of-contents) Overview

Adding new notes to a digital Zettelkasten should be easy. Blank note files present no problems, but what if new notes should comply with a certain template structure? What if a Zettelkasten uses several *different* note templates? This adds unnecessary friction to what should be a simple writing process. Copying and pasting templates can be an irritating distraction when all we really want to do is quickly record a sudden insight in a new note file.

Maintaining consistent note structure can also be a problem. What if we decide file names should follow a different format than our earlier notes? Or what if we suddenly need accurate metadata about each of our notes for a new Zettelkasten tool to function correctly? Reversing early note structure decisions becomes a time-consuming slog as a Zettelkasten grows. Our focus should be on writing new notes, not managing note files and metadata.

Zettelcorn takes the manual labor out of maintaining a digital Zettelkasten. Add one, two, or a hundred blank notes at a time using any custom template. Rename files in the entire Zettelkasten (or specific directories) with very little effort. Parse existing notes then inject a unique ID, title, and keyword list into YAML frontmatter for each note. Maintaining a digital Zettelkasten should not be a struggle. Zettelcorn makes it easy to focus on the fun parts.

## [🠕](#-table-of-contents) Install

1. Install Bun by following [the steps on the official website](https://bun.sh/docs/installation).
2. Open a terminal window.
3. Install the Zettelcorn CLI globally from GitHub:

```bash
$> bun add -g github:davidtimmons/zettelcorn
```

4. Run `zettelcorn` from your terminal (works on Linux, macOS, and Windows PowerShell):

```bash
$> zettelcorn
```

### Bun Compatibility

Zettelcorn was last tested with Bun v1.

### Install from a Local Clone

If you prefer to run Zettelcorn from a local copy of the repository, install its dependencies and link the CLI binary onto your `PATH`:

```bash
$> git clone https://github.com/davidtimmons/zettelcorn.git
$> cd zettelcorn
$> bun install
$> bun link
```

```bash
$> zettelcorn
```

### Standalone Executable

Bun can also compile Zettelcorn into a single standalone binary with no runtime dependencies:

```bash
$> bun run compile
$> ./dist/zettelcorn
```

### Caution

Zettelcorn modifies files in your Zettelkasten. While Zettelcorn is well-tested, be sure to back up
your files before using it. The only undo is the one you provide!

## [🠕](#-table-of-contents) Documentation

See [the Zettelcorn manual](./MANUAL.md) for detailed instructions on using this CLI tool.

## [🠕](#-table-of-contents) Develop

Zettelcorn includes a permissive license. You are free to modify the source code to suit your needs. Use `bun` and the scripts defined in `package.json` to develop and test locally.

After cloning the project, install dependencies:

```bash
$> bun install
```

Run the Zettelcorn test suite:

```bash
$> bun test
```

Run TypeScript type-checking:

```bash
$> bun run typecheck
```

Run Zettelcorn directly from the repository:

```bash
$> bun start
```

Compile a standalone binary into `./dist/zettelcorn`:

```bash
$> bun run compile
```

## [🠕](#-table-of-contents) Contribute

Is there a feature you want that Zettelcorn doesn't have?
[Suggestions](https://github.com/davidtimmons/zettelcorn/issues) and
[contributions](https://github.com/davidtimmons/zettelcorn/pulls) are welcome!

## [🠕](#-table-of-contents) Credits

The illustration above is from [unDraw](https://undraw.co/).

## [🠕](#-table-of-contents) License

Licensed under [the MIT license](./LICENSE).
