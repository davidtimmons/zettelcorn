import { describe, expect, test } from "bun:test";
import * as FS from "node:fs";
import * as Path from "node:path";
import { RenameFiles } from "#command-rename-files";
import * as Commands from "#commands";

const { _write } = RenameFiles.__private__;

const MENU_OPTIONS = Object.freeze({
  dashed: false,
  directory: "",
  markdown: false,
  pattern: "",
  recursive: false,
  silent: true,
  skip: false,
  verbose: false,
});

describe("suite :: COMMANDS/RENAME_FILES/RENAME_FILES", () => {
  test("_write() should rename a file", async () => {
    // setup
    const basePath = "./test/test_data/filter/";
    const oldPath = Path.join(basePath, "test.md");
    const newPath = Path.join(basePath, "hello.md");

    // test
    const oldPathReal = FS.realpathSync(oldPath);
    expect(oldPathReal.length).toBeGreaterThan(0);

    await _write(
      {
        applyPattern: (_x: any) => "hello.md",
        ...MENU_OPTIONS,
        dashed: true,
        directory: basePath,
        pattern: "hello-",
      },
      {
        fileContent: "",
        fileName: "test.md",
        meta: {},
        path: oldPath,
        yaml: {},
      },
    );

    const newPathReal = FS.realpathSync(newPath);
    expect(newPathReal.length).toBeGreaterThan(0);

    // resetFileNames
    FS.renameSync(newPathReal, oldPathReal);
  });

  test("run() should rename all files", async () => {
    // setup
    const basePath = "./test/test_data/recursion/deeper";

    // test before
    const oldPath01 = FS.realpathSync(Path.join(basePath, "test_deep.md"));
    const oldPath02 = FS.realpathSync(Path.join(basePath, "test_text.txt"));

    // modify files
    await RenameFiles.run({
      ...MENU_OPTIONS,
      dashed: true,
      directory: basePath,
      pattern: "{id}-hello.md",
    });

    // test after
    const newPath01 = FS.realpathSync(Path.join(basePath, "456-hello.md"));
    const newPath02 = FS.realpathSync(Path.join(basePath, "1849-hello.md"));
    FS.renameSync(newPath01, oldPath01);
    FS.renameSync(newPath02, oldPath02);
  });

  test("run() should not freeze when renaming many files", async () => {
    // setup - tests 500 files
    const timeLimit = 5_000;
    const basePath = "./test/test_data/bulk";
    const fileNames: [string, string][] = [];

    for (const dirEntry of FS.readdirSync(basePath, { withFileTypes: true })) {
      const originalName = dirEntry.name;
      const newName = originalName.slice(0, -3) + "-hello.md";
      fileNames.push([newName, originalName]);
    }

    const resetFileNames = (entries: [string, string][]) => {
      entries.forEach(([newName, originalName]) => {
        try {
          const newPath = FS.realpathSync(Path.join(basePath, newName));
          const oldPath = Path.join(basePath, originalName);
          FS.renameSync(newPath, oldPath);
        } catch (_error) {
          // Clean up everything there is to clean up rather than failing.
        }
      });
    };

    // Performance timing together with a cleared timeout creates a consistent timeout check.
    const fail = () => {
      throw Error("The process has frozen.");
    };
    const fiveSecondTimer = setTimeout(fail, timeLimit);

    // modify files
    const startTimer = performance.now();
    const { status } = await RenameFiles.run({
      ...MENU_OPTIONS,
      dashed: true,
      directory: basePath,
      pattern: "{id}-hello.md",
    });
    const endTimer = performance.now();

    // cleanup
    resetFileNames(fileNames);

    // test
    clearTimeout(fiveSecondTimer);
    expect(status).toEqual(Commands.TStatusCodes.OK);
    if (endTimer - startTimer >= timeLimit) {
      fail();
    }
  });
});
