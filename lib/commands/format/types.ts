/** @module commands/format/types */

import type * as CT from "../types.ts";
import type { Types as CLITypes } from "#cli";

export type TFormatRunOptions = CT.TRunOptions & CLITypes.TCLIStandardOptions;
export type TFormatRun = (options: TFormatRunOptions) => CT.TRunResult;
