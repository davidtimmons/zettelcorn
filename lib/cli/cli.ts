/**
 * Creates the CLI menu displayed to the user. Each command provides its own menu description.
 * @protected
 * @module cli/cli
 * @see module:cli/mod
 * @see module:zettelcorn
 * @see {@link https://github.com/cacjs/cac|Command And Conquer}
 */

import { cac as CAC } from "cac";
import { Flags as FormatFlags } from "#command-format";
import { Flags as InitFlags } from "#command-init";
import { Flags as InjectIdFlags } from "#command-inject-id";
import { Flags as InjectKeywordsFlags } from "#command-inject-keywords";
import { Flags as InjectTitleFlags } from "#command-inject-title";
import { Flags as NewZettelFlags } from "#command-new-zettel";
import { Flags as RenameFilesFlags } from "#command-rename-files";
import type * as T from "./types.ts";

export function init(options: T.TCLIInit): void {
  const flags: T.TCLIFlags = CAC(options.appName);

  FormatFlags.addFormatCommand(options, flags);
  InitFlags.addInitCommand(options, flags);
  InjectIdFlags.addInjectIdCommand(options, flags);
  InjectKeywordsFlags.addInjectKeywordsCommand(options, flags);
  InjectTitleFlags.addInjectTitleCommand(options, flags);
  NewZettelFlags.addNewZettelCommand(options, flags);
  RenameFilesFlags.addRenameFilesCommand(options, flags);

  flags.help();
  flags.version(options.appVersion);

  const argv = options.argv ?? process.argv;
  if (argv.slice(2).length > 0) {
    _tryParse(flags, argv);
  } else {
    flags.outputHelp();
  }
}

function _tryParse(flags: T.TCLIFlags, argv?: string[]): void {
  try {
    flags.parse(argv);
  } catch (err) {
    if (err instanceof Error && err.name === "CACError") {
      process.exitCode = 1;
      console.error(
        [`error: ${err.message}`, "", "For more information, try --help"].join(
          "\r\n",
        ),
      );
    } else {
      throw err;
    }
  }
}

export const __private__ = {
  _tryParse,
};
