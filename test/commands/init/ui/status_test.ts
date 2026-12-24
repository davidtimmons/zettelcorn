import { describe, expect, test } from "bun:test";
import { Status } from "#command-init";
import * as Commands from "#commands";
import * as ConfigFiles from "#config-files";

const TExitCodes = Commands.TExitCodes;

const CONSOLE_LOG = console.log;
const MENU_OPTIONS = Object.freeze({
  directory: "",
  force: false,
  markdown: false,
  recursive: false,
  silent: false,
  verbose: false,
});

function runAfter() {
  console.log = CONSOLE_LOG;
}

describe("suite :: COMMANDS/INIT/UI/STATUS", () => {
  test("notifyUserOfExit() should notify when directory not found", () => {
    console.log = (...args: any[]): void => {
      const message: string = args[0];
      expect(message).toContain("directory you entered does not exist");
    };

    Status.notifyUserOfExit({
      ...MENU_OPTIONS,
      exitCode: TExitCodes.NO_DIRECTORY_FOUND,
      configDirectory: ConfigFiles.MetaData.localDirectory,
    });

    runAfter();
  });

  test("notifyUserOfExit() should notify when directory already exists", () => {
    console.log = (...args: any[]): void => {
      const message: string = args[0];
      expect(message).toContain("configuration directory already exists");
    };

    Status.notifyUserOfExit({
      ...MENU_OPTIONS,
      exitCode: TExitCodes.INVALID_DIRECTORY,
      configDirectory: ConfigFiles.MetaData.localDirectory,
    });

    runAfter();
  });

  test("notifyUserOfExit() should notify when exiting unexpectedly", () => {
    console.log = (...args: any[]): void => {
      const message: string = args[0];
      expect(message).toContain("unexpected error");
      expect(message).not.toContain("This is the error");
    };

    Status.notifyUserOfExit({
      ...MENU_OPTIONS,
      exitCode: TExitCodes.UNKNOWN_ERROR,
      configDirectory: ConfigFiles.MetaData.localDirectory,
    });

    console.log = (...args: any[]): void => {
      const message: string = args[0];
      expect(message).toContain("unexpected error");
      expect(message).toContain("This is the error");
      expect(message).toContain("Hello Error");
    };

    Status.notifyUserOfExit({
      ...MENU_OPTIONS,
      exitCode: TExitCodes.UNKNOWN_ERROR,
      error: new Error("Hello Error"),
      configDirectory: ConfigFiles.MetaData.localDirectory,
    });

    runAfter();
  });
});
