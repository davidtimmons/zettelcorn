import { describe, expect, test } from "bun:test";
import { Status } from "#command-rename-files";
import * as Commands from "#commands";

const TExitCodes = Commands.TExitCodes;

const CONSOLE_LOG = console.log;
const MENU_OPTIONS = Object.freeze({
  dashed: false,
  directory: "/test/test_data",
  markdown: false,
  pattern: "",
  recursive: false,
  silent: false,
  skip: false,
  verbose: false,
});

function runAfter() {
  console.log = CONSOLE_LOG;
}

describe("suite :: COMMANDS/RENAME_FILES/UI/STATUS", () => {
  test.todo("confirmChange() should confirm file rename with the user");

  test("notifyUserOfExit() should notify when pattern is invalid", () => {
    console.log = (...args: any[]): void => {
      const message: string = args[0];
      expect(message).toContain("valid pattern must include");
    };

    Status.notifyUserOfExit({
      ...MENU_OPTIONS,
      exitCode: TExitCodes.INVALID_PATTERN,
    });

    runAfter();
  });

  test("notifyUserOfExit() should notify when frontmatter not found", () => {
    console.log = (...args: any[]): void => {
      const message: string = args[0];
      expect(message).toContain("contain YAML frontmatter");
    };

    Status.notifyUserOfExit({
      ...MENU_OPTIONS,
      exitCode: TExitCodes.NO_FRONTMATTER_FOUND,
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
    });

    runAfter();
  });
});
