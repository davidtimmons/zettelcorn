/** @module commands/format/ui/flags */

import type { Types as CLITypes } from "#cli";
import { TStatusCodes } from "../../mod.ts";
import { toError } from "#utilities";

export function addFormatCommand(
  options: CLITypes.TCLIInit,
  flags: CLITypes.TCLIFlags,
): void {
  const format = options.format;
  if (!format) return;

  flags
    .command(
      "format <directory>",
      "Remove trailing whitespace from .md and .txt files",
    )
    .option(
      "--markdown",
      "Only modify Markdown files by looking for the *.md extension",
    )
    .option(
      "--recursive",
      "Run command on a directory and all its sub-directories",
    )
    .option(
      "--silent",
      "Run command with no console output and automatic yes to prompts",
    )
    .option(
      "--verbose",
      "List all files that were formatted",
    )
    .example("format --markdown --recursive ./zettelkasten")
    .action(async (directory: string, args: CLITypes.TCLIStandardOptions) => {
      const silent = Boolean(args.silent);
      try {
        const result = await format({
          directory,
          markdown: Boolean(args.markdown),
          recursive: Boolean(args.recursive),
          silent,
          verbose: Boolean(args.verbose),
        });
        if (result.status === TStatusCodes.ERROR) process.exitCode = 1;
      } catch (err) {
        if (!silent) console.error(toError(err).message);
        process.exitCode = 1;
      }
    });
}
