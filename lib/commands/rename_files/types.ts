/**
 * Types for this command module.
 * @protected
 * @module commands/rename_files/types
 * @see module:commands/rename_files/mod
 */

import type * as CT from "../types.ts";
import type { Types as CLITypes } from "#cli";

export type TRenameFilesOptions = CLITypes.TCLIStandardOptions & {
  dashed: boolean;
};

export type TRenameFilesRunOptions = CT.TRunOptions &
  TRenameFilesOptions & {
    readonly pattern: string;
  };

export type TRenameFilesRunResult = CT.TRunResult;

export interface TRenameFilesRun {
  (options: TRenameFilesRunOptions): TRenameFilesRunResult;
}

export type TRenameFilesTransform = (yaml: { [key: string]: any }) => string;

export type TRenameFilesWriteOptions = TRenameFilesRunOptions & {
  readonly applyPattern: TRenameFilesTransform;
};
