import { describe, expect, test } from "bun:test";
import * as FS from "node:fs";
import * as Path from "node:path";
import { NewZettel } from "#command-new-zettel";
import * as $ from "#utilities";

const MENU_OPTIONS = Object.freeze({
  default: false,
  directory: "",
  force: false,
  markdown: false,
  recursive: false,
  silent: true,
  template: "default",
  total: 1,
  verbose: false,
  zettelcornConfigDirectory: "test/test_data/.zettelcorn",
});

function runBefore(): string {
  const basePath = FS.realpathSync("./test/test_data/write");
  return FS.mkdtempSync(Path.join(basePath, "NewZettelTest_run()_"));
}

async function runAfter(dir: string) {
  await $.removeDirectory(dir);
}

describe("suite :: COMMANDS/NEW_ZETTEL/NEW_ZETTEL", () => {
  test("_getZettelTemplate() should get the correct zettel template", async () => {
    const [fileName01, fileData01, isLocal01] = await NewZettel.__private__
      ._getZettelTemplate(MENU_OPTIONS);

    expect(fileName01).toEqual("{id}.md.zettel");
    expect(fileData01.length).toBeGreaterThan(0);
    expect(isLocal01).toEqual(true);

    const [fileName02, fileData02, isLocal02] = await NewZettel
      .__private__._getZettelTemplate({
        ...MENU_OPTIONS,
        default: false,
        template: "alt",
      });

    expect(fileName02).toEqual("{id}-alt.md.alt.zettel");
    expect(fileData02.length).toBeGreaterThan(0);
    expect(isLocal02).toEqual(true);
  });

  test("run() should write new zettel files to a directory", async () => {
    // setup
    const writePath = runBefore();

    // test
    const start = new Set(FS.readdirSync(writePath, { withFileTypes: true }));
    expect(start.size).toEqual(0);

    await NewZettel.run({
      ...MENU_OPTIONS,
      default: true,
      directory: writePath,
      total: 3,
    });

    const finish = new Set(FS.readdirSync(writePath, { withFileTypes: true }));
    expect(finish.size).toEqual(3);
    finish.forEach((file) => {
      expect(file.isFile()).toEqual(true);
    });

    // cleanup
    await runAfter(writePath);
  });

  test("run() should write a new zettel file based on a selected template", async () => {
    // setup
    const writePath = runBefore();

    // test
    const start = new Set(FS.readdirSync(writePath, { withFileTypes: true }));
    expect(start.size).toEqual(0);

    await NewZettel.run({
      ...MENU_OPTIONS,
      directory: writePath,
      template: "alt",
    });

    const finish = new Set(FS.readdirSync(writePath, { withFileTypes: true }));
    expect(finish.size).toEqual(1);
    finish.forEach((file) => {
      expect(file.isFile()).toEqual(true);
    });

    // cleanup
    await runAfter(writePath);
  });
});
