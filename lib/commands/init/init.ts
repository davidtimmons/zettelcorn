/**
 * Initializes a Zettelcorn project directory with configuration files.
 * @protected
 * @implements {ICommandModule}
 * @module commands/init/init
 * @see module:commands/init/mod
 */

import * as FS from "node:fs";
import * as Path from "node:path";
import * as ConfigFiles from "#config-files";
import * as $ from "#utilities";
import { TExitCodes, TStatusCodes } from "../mod.ts";
import type * as Types from "./types.ts";
import * as Status from "./ui/status.ts";

const { MetaData, ZcConfig, Zettel } = ConfigFiles;

export async function run(
  options: Types.TInitRunOptions,
): Types.TInitRunResult {
  // Verify CLI input before writing any data.
  await _preflightCheck(options);

  const basePath = FS.realpathSync(options.directory);
  const writePath = Path.join(basePath, MetaData.localDirectory);

  // Add .zettelcorn configuration files to be copied here:
  const configFiles: [string, string][] = [
    [Path.join(writePath, Zettel.fileName), Zettel.fileData],
    [Path.join(writePath, ZcConfig.fileName), ZcConfig.fileData],
  ];

  // If something goes wrong when writing files, fail and attempt to remove anything written.
  try {
    await _writeConfigFiles(options, writePath, configFiles);
  } catch (error) {
    Status.notifyUserOfExit({
      ...options,
      error: $.toError(error),
      exitCode: TExitCodes.WRITE_ERROR,
      configDirectory: MetaData.localDirectory,
    });
    await _undoWriteConfigFiles(writePath, options.silent);
    process.exit(1);
  }

  // Report all files written to orient the user as to what was added to their drive.
  if (!options.silent && options.verbose) {
    const results = configFiles.map((configFile) => {
      const [filePath] = configFile;
      return filePath;
    });
    Status.notifyUserOfCompletion(writePath, results);
  }

  return Promise.resolve({ status: TStatusCodes.OK });
}

/**
 * Check all pre-conditions before attempting to write any files. Fail fast rather than
 * guessing what the user may have meant.
 */
async function _preflightCheck(options: Types.TInitRunOptions) {
  // Paths cannot be generated against a directory that does not exist. Do not create
  // directories and files based on a typo.
  const baseDirExists = await $.doesFileOrDirectoryExist(options.directory);
  if (!baseDirExists) {
    Status.notifyUserOfExit({
      ...options,
      exitCode: TExitCodes.NO_DIRECTORY_FOUND,
      configDirectory: MetaData.localDirectory,
    });
    process.exit(1);
  }

  // Rather than fail on individual files, fail if the directory exists and offer a flag to
  // overwrite files. This makes updating configuration easier for new CLI versions.
  const basePath = FS.realpathSync(options.directory);
  const writePath = Path.join(basePath, MetaData.localDirectory);
  const configDirExists = await $.doesFileOrDirectoryExist(writePath);
  if (!options.force && configDirExists) {
    Status.notifyUserOfExit({
      ...options,
      exitCode: TExitCodes.INVALID_DIRECTORY,
      configDirectory: MetaData.localDirectory,
    });
    process.exit(1);
  }
}

async function _writeConfigFiles(
  options: Types.TInitRunOptions,
  writePath: string,
  configFiles: [string, string][],
): Promise<void[]> {
  if (options.force) {
    await $.removeDirectory(writePath);
  }
  FS.mkdirSync(writePath);
  return Promise.all(
    configFiles.map((configFile) => {
      const [filePath, fileData] = configFile;
      return FS.promises.writeFile(filePath, fileData, "utf8");
    }),
  );
}

async function _undoWriteConfigFiles(writePath: string, silent: boolean) {
  const notify = $.maybeNotifyUser.bind(null, !silent);
  notify("Attempting to remove configuration files...");
  const wasSuccessful = await $.removeDirectory(writePath);
  if (wasSuccessful) {
    notify("Successfully removed all configuration files!", {
      style: $.TUIStyles.GREEN,
    });
  } else {
    notify("Could not read the directory.", {
      style: $.TUIStyles.RED,
    });
  }
}

export const __private__ = {
  _preflightCheck,
  _undoWriteConfigFiles,
  _writeConfigFiles,
};

export default { run };
