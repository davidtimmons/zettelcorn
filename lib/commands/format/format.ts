/**
 * Remove trailing whitespace without parsing or reserializing frontmatter.
 * @module commands/format/format
 */

import { isUtf8 } from "node:buffer";
import * as FS from "node:fs/promises";
import * as $ from "#utilities";
import { TStatusCodes } from "../mod.ts";
import { confirmChange } from "./ui/status.ts";
import type { TFormatRun } from "./types.ts";

interface TChange {
  path: string;
  original: string;
  formatted: string;
}

export const run: TFormatRun = async (options) => {
  const files = options.markdown ? "*.md" : "*.{md,txt}";
  const glob = new Bun.Glob(options.recursive ? `**/${files}` : files);
  const changes: TChange[] = [];

  for await (const path of glob.scan({
    cwd: options.directory,
    absolute: true,
    followSymlinks: false,
    onlyFiles: true,
  })) {
    const bytes = await FS.readFile(path);
    if (!isUtf8(bytes) || bytes.includes(0)) continue;

    // Leave a leading BOM and line separators, including a final newline, intact.
    const original = bytes.toString("utf8");
    const formatted = original.replace(/[^\S\r\n\u2028\u2029\uFEFF]+$/gm, "");
    if (formatted !== original) changes.push({ path, original, formatted });
  }

  if (changes.length === 0) {
    $.maybeNotifyUser(!options.silent, "No files need formatting.");
    return { status: TStatusCodes.OK };
  }
  if (!options.silent && !(await confirmChange(changes.length))) {
    return { status: TStatusCodes.OK };
  }

  const verbose = options.verbose && !options.silent;
  const result = await $.writeQueuedFiles(
    async (_, file) => {
      const stat = await FS.lstat(file.path);
      if (
        !stat.isFile() ||
        (await $.readTextFile(file.path)) !== file.original
      ) {
        throw Error(`File changed before formatting: ${file.path}`);
      }
      await $.writeExistingTextFile(file.path, file.formatted);
      $.maybeNotifyUser(verbose, file.path);
    },
    {
      silent: options.silent,
      verbose,
      startWorkMsg: "Formatted files:",
      endWorkMsg: `Formatted ${changes.length} ${changes.length === 1 ? "file" : "files"}.`,
    },
    changes,
  );

  if (result.error) throw result.error;
  return { status: TStatusCodes.OK };
};

export default { run };
