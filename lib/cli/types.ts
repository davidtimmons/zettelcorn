/**
 * Types for the CLI module.
 * @protected
 * @module cli/types
 * @see module:cli/mod
 */

import type { CAC } from "cac";
import type { Types as FormatTypes } from "#command-format";
import type { Types as InitTypes } from "#command-init";
import type { Types as InjectIdTypes } from "#command-inject-id";
import type { Types as InjectKeywordsTypes } from "#command-inject-keywords";
import type { Types as InjectTitleTypes } from "#command-inject-title";
import type { Types as NewZettelTypes } from "#command-new-zettel";
import type { Types as RenameFilesTypes } from "#command-rename-files";

export type TCLIFlags = CAC;

export interface TCLIInit {
  readonly appName: string;
  readonly appVersion: string;
  readonly argv?: string[];
  readonly format?: FormatTypes.TFormatRun;
  readonly init?: InitTypes.TInitRun;
  readonly injectId?: InjectIdTypes.TInjectIdRun;
  readonly injectKeywords?: InjectKeywordsTypes.TInjectKeywordsRun;
  readonly injectTitle?: InjectTitleTypes.TInjectTitleRun;
  readonly newZettel?: NewZettelTypes.TNewZettelRun;
  readonly renameFiles?: RenameFilesTypes.TRenameFilesRun;
}

export interface TCLIStandardOptions {
  directory: string;
  markdown: boolean;
  recursive: boolean;
  silent: boolean;
  verbose: boolean;
}
