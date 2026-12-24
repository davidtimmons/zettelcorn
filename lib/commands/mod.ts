/**
 * Generic wrapper that enables dynamic dispatch for all exposed CLI features.
 * @module commands/mod
 */

export { default } from "./command.ts";
export * as Commands from "./command.ts";
export type * as Types from "./types.ts";
export { TExitCodes, TStatusCodes } from "./types_enums.ts";
