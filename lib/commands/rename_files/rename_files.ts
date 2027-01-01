/**
 * Rename files containing YAML frontmatter.
 * @protected
 * @implements {ICommandModule}
 * @module commands/rename_files/rename_files
 * @see module:commands/rename_files/mod
 */

import * as FS from "node:fs";
import * as Path from "node:path";
import * as $ from "#utilities";
import { TExitCodes, TStatusCodes } from "../mod.ts";
import type * as Types from "./types.ts";
import * as Status from "./ui/status.ts";

export async function run(
  options: Types.TRenameFilesRunOptions,
): Types.TRenameFilesRunResult {
  // The rename files feature is intended to work with YAML frontmatter.
  const hasToken = $.hasTokenExp(options.pattern);
  if (!hasToken) {
    Status.notifyUserOfExit({
      ...options,
      exitCode: TExitCodes.INVALID_PATTERN,
    });
    process.exit(1);
  }

  // The file renaming function requires a valid file and YAML object.
  let fileQueue: $.TReadResult[] = [];
  try {
    fileQueue = await $.buildFileQueue({
      ...options,
      requireMarkdown: options.markdown,
      requireYaml: true,
      yamlTransformation: ({ fileYAML }) => $.proxyPrintOnAccess(fileYAML),
    });
  } catch (err) {
    Status.notifyUserOfExit({
      ...options,
      error: $.toError(err),
      exitCode: TExitCodes.UNKNOWN_ERROR,
    });
    throw err;
  }

  // Compose the function that renames all selected files on the drive.
  const applyPattern = $.composeFunctions()
    .apply($.generateGetterFromTokenExp(options.pattern))
    .applyIf(options.dashed, $.dasherize).compose;

  if (!options.silent) {
    await _confirmChangeWithUser(options, fileQueue, applyPattern);
  }

  const writeResult = await $.writeQueuedFiles(
    _write,
    {
      ...options,
      applyPattern,
      startWorkMsg: `Renamed files:`,
    },
    fileQueue,
  );

  let status: TStatusCodes;
  if (writeResult.status === $.TWriteStatusCodes.OK) {
    status = TStatusCodes.OK;
  } else {
    status = TStatusCodes.ERROR;
  }

  return { status };
}

async function _confirmChangeWithUser(
  options: Types.TRenameFilesRunOptions,
  fileQueue: $.TReadResult[],
  applyPattern: Types.TRenameFilesTransform,
): Promise<void> {
  // Find the first file example with a YAML object.
  const firstExample = $.findFirstExample(fileQueue, (file) => {
    return !$.isEmpty(file.yaml);
  });

  // Confirm change before renaming all files.
  const noFrontmatterFound = $.isEmpty(firstExample);
  if (noFrontmatterFound) {
    Status.notifyUserOfExit({
      ...options,
      exitCode: TExitCodes.NO_FRONTMATTER_FOUND,
    });
    process.exit(1);
  }

  const userResponse = await Status.confirmChange({
    newFileName: applyPattern(firstExample?.yaml || {}),
    oldFileName: firstExample?.fileName || "",
    pattern: options.pattern,
  });

  // Process user response.
  const changeRejected = userResponse.match(/[yY]/) === null;
  if (changeRejected) process.exit(0);
}

async function _write(
  options: Types.TRenameFilesWriteOptions,
  file: $.TReadResult,
): Promise<void> {
  const basePath = Path.dirname(file.path);
  const newName = options.applyPattern(file.yaml);
  const newPath = Path.join(basePath, newName);
  const oldPath = file.path;

  // Skip files with the same path rather than failing.
  if (newPath === oldPath) return;

  await FS.promises.rename(oldPath, newPath);

  if (!options.silent && options.verbose) {
    $.notifyUserOfChange(oldPath, newPath);
  }
}

export const __private__ = {
  _confirmChangeWithUser,
  _write,
};

export default { run };
