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
    .command("format <directory>", "Trim trailing whitespace in .md and .txt notes")
    .option("--markdown", "Only modify Markdown files with the .md extension")
    .option("--recursive", "Include notes in subdirectories")
    .option("--silent", "Skip the confirmation and suppress output")
    .option("--verbose", "List each formatted file")
    .example("format --recursive ./zettelkasten")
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
