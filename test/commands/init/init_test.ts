import { describe, expect, test } from "bun:test";
import * as FS from "node:fs";
import * as Path from "node:path";
import { Init } from "#command-init";
import * as ConfigFiles from "#config-files";
import * as $ from "#utilities";

const MENU_OPTIONS = Object.freeze({
  directory: "",
  force: false,
  markdown: false,
  recursive: false,
  silent: true,
  verbose: false,
});

function runBefore(): string {
  const basePath = FS.realpathSync("./test/test_data/write");
  return FS.mkdtempSync(Path.join(basePath, "InitTest_run()_"));
}

async function runAfter(dir: string) {
  await $.removeDirectory(dir);
}

describe("suite :: COMMANDS/INIT/INIT", () => {
  test("run() should copy configuration files to a .zettelcorn directory", async () => {
    // setup
    const writePath = runBefore();
    const configDirectory = Path.join(writePath, ".zettelcorn");

    // test
    const goalPaths = [
      configDirectory,
      Path.join(configDirectory, ConfigFiles.Zettel.fileName),
      Path.join(configDirectory, ConfigFiles.ZcConfig.fileName),
    ];

    await Init.run({
      ...MENU_OPTIONS,
      directory: writePath,
    });

    for (const goalPath of goalPaths) {
      const actual = await $.doesFileOrDirectoryExist(goalPath);
      expect(actual).toEqual(true);
    }

    // cleanup
    await runAfter(writePath);
  });

  test("run() should overwrite existing configuration files in a .zettelcorn directory", async () => {
    // setup
    const writePath = runBefore();
    const configDirectory = Path.join(writePath, ".zettelcorn");

    const falsePath = Path.join(configDirectory, "hello-world.md");
    FS.mkdirSync(configDirectory);
    FS.writeFileSync(falsePath, "hello world", "utf8");

    // test
    const goalPaths = [
      configDirectory,
      Path.join(configDirectory, ConfigFiles.Zettel.fileName),
    ];

    for (let i = 0, len = 3; i < len; i++) {
      await Init.run({
        ...MENU_OPTIONS,
        directory: writePath,
        force: true,
      });
    }

    for (const goalPath of goalPaths) {
      const actual = await $.doesFileOrDirectoryExist(goalPath);
      expect(actual).toEqual(true);
    }

    const falsePathExists = await $.doesFileOrDirectoryExist(falsePath);
    expect(falsePathExists).toEqual(false);

    // cleanup
    await runAfter(writePath);
  });
});
