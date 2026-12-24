import { describe, expect, test } from "bun:test";
import { CLI, type Types as CLITypes } from "#cli";

const { _tryParse } = CLI.__private__;

describe("suite :: CLI/CLI", () => {
  test("init() should display help with no command given", (): void => {
    // setup
    const originalConsoleInfo = console.info;
    let output = "";

    // test
    console.info = (...args: any[]): void => {
      output = args[0];
    };

    try {
      CLI.init({
        appName: "zettelcorn",
        appVersion: "0.0.0",
        argv: ["bun", "zettelcorn"],
        renameFiles: async (_options: object) => Promise.resolve({ status: 0 }),
      });

      expect(output.length).toBeGreaterThan(0);
      expect(output).toContain("zettelcorn <command> [options]");
    } finally {
      // cleanup
      console.info = originalConsoleInfo;
    }
  });

  test("_tryParse() should throw on an unexpected error", (): void => {
    expect((): void => {
      _tryParse({} as CLITypes.TCLIFlags);
    }).toThrow();
  });

  test("_tryParse() should display a helpful error message", (): void => {
    // setup
    const originalConsoleError = console.error;
    const originalExitCode = process.exitCode;
    let output = "";
    const cacError = new Error("Unknown option");
    cacError.name = "CACError";
    const cacObject = {
      parse: () => {
        throw cacError;
      },
    } as unknown as CLITypes.TCLIFlags;

    // test
    console.error = (...args: any[]): void => {
      output = args[0];
    };

    try {
      _tryParse(cacObject);

      expect(output.length).toBeGreaterThan(0);
      expect(output).toContain("try --help");
      expect(process.exitCode).toEqual(1);
    } finally {
      // cleanup
      console.error = originalConsoleError;
      process.exitCode = originalExitCode ?? 0;
    }
  });
});
