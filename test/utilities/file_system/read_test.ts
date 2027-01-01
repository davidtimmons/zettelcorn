import { describe, expect, test } from "bun:test";
import * as FS from "node:fs";
import * as Path from "node:path";
import { FileSystemUtilities as FS$ } from "#utilities";

describe("suite :: UTILITIES/FILE_SYSTEM/READ", () => {
  test("buildFileQueue() should collect files", async () => {
    const results = await FS$.buildFileQueue({
      directory: "test/test_data/recursion",
      recursive: false,
    });

    expect(results.length).toEqual(1);

    const md = results[0];
    expect(md).toBeDefined();
    expect(md!.fileName).toEqual("test.md");
    expect(md!.path.length).toBeGreaterThan(0);
    expect(md!.yaml).toEqual({
      title: "My Test Data",
      id: 123,
      keywords: ["Deno", 123, true],
      dictionary: { string: "Deno", number: 123, bool: true },
    });
  });

  test("buildFileQueue() should recursively collect files with YAML", async () => {
    const results = await FS$.buildFileQueue({
      directory: "test/test_data/recursion",
      recursive: true,
      requireYaml: true,
    });

    expect(results.length).toEqual(3);
    const deepMd = results.find((result) => result.fileName === "test_deep.md");
    expect(deepMd).toBeDefined();
    expect(deepMd!.path.length).toBeGreaterThan(0);
    expect(deepMd!.yaml).toEqual({
      title: "Deeper test data",
      id: 456,
      extra: "My extra key",
    });
  });

  test("buildFileQueue() should recursively collect Markdown files", async () => {
    const results01 = await FS$.buildFileQueue({
      directory: "test/test_data/recursion",
      recursive: true,
      requireMarkdown: true,
    });

    expect(results01.length).toEqual(2);

    const results02 = await FS$.buildFileQueue({
      directory: "test/test_data/recursion",
      recursive: true,
      requireMarkdown: false,
    });

    expect(results02.length).toEqual(3);
  });

  test("buildFileQueue() should collect files with custom meta data", async () => {
    const results01 = await FS$.buildFileQueue({
      directory: "test/test_data/filter",
      recursive: false,
      metaTransformation: ({ name }) => name,
    });

    expect(results01.length).toEqual(3);
    results01.forEach((result01) =>
      expect(result01.meta.length).toBeGreaterThan(0),
    );

    const results02 = await FS$.buildFileQueue({
      directory: "test/test_data/filter",
      recursive: false,
      requireMeta: true,
      metaTransformation: ({ extension }) => {
        if (extension === ".js") return true;
        return undefined;
      },
    });

    expect(results02.length).toEqual(1);
    expect(results02[0]?.meta).toEqual(true);
  });

  test("readTextFile() should read a text file at a path", async () => {
    let actual = await FS$.readTextFile("test/test_data/filter/test.md");
    expect(actual).toContain("This is a markdown file");

    actual = await FS$.readTextFile("");
    expect(actual).toContain("");
  });

  test("doesFileOrDirectoryExist() should check if a resource exists at a path", async () => {
    const directory = FS.realpathSync("test/test_data/filter/");
    const trueFile = Path.join(directory, "test.md");
    const falseFile = Path.join(directory, "asdf.asdf");

    expect(await FS$.doesFileOrDirectoryExist(directory)).toEqual(true);
    expect(await FS$.doesFileOrDirectoryExist(trueFile)).toEqual(true);
    expect(await FS$.doesFileOrDirectoryExist(falseFile)).toEqual(false);
  });

  test("getLocalConfigFile() should retrieve a Zettelcorn configuration file", async () => {
    const readDir = "test/test_data/read/";
    const [fileName, fileData] = await FS$.getLocalConfigFile(
      ".zettel",
      readDir,
    );
    expect(fileName).toEqual("hello_world.zettel");
    expect((fileData as string).trim()).toEqual("Hello World");

    const falseResult = await FS$.getLocalConfigFile(".asdf", readDir);
    expect(falseResult).toEqual([]);
  });
});
