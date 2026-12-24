/**
 * Types for this command module.
 * @protected
 * @module commands/inject_title/types
 * @see module:commands/inject_title/mod
 */

import type * as CT from "../types.ts";
import type { Types as CLITypes } from "#cli";

export type TInjectTitleOptions = CLITypes.TCLIStandardOptions & {
  s?: boolean;
  skip: boolean;
};

export type TInjectTitleRunOptions = CT.TRunOptions & TInjectTitleOptions;

export type TInjectTitleRunResult = CT.TRunResult;

export interface TInjectTitleRun {
  (options: TInjectTitleRunOptions): TInjectTitleRunResult;
}

export type TInjectTitleWriteOptions = TInjectTitleRunOptions;
