import { describe, expect, test } from "bun:test";
import * as FS from "node:fs";
import * as Path from "node:path";
import { InjectKeywords } from "#command-inject-keywords";
import * as $ from "#utilities";

const { _yamlTransformation } = InjectKeywords.__private__;

const MENU_OPTIONS = Object.freeze({
  directory: "",
  heuristic: false,
  markdown: false,
  merge: false,
  recursive: false,
  silent: true,
  skip: false,
  verbose: false,
});

const TRANSFORM_OPTIONS = Object.freeze({
  extension: "",
  fileContent: "",
  fileYAML: Object.freeze({}),
  isDirectory: false,
  name: "",
  path: "",
});

describe("suite :: COMMANDS/INJECT_KEYWORDS/INJECT_KEYWORDS", () => {
  test("_yamlTransformation() should inject topic tags into a YAML object", () => {
    const actual01 = _yamlTransformation(MENU_OPTIONS, {
      ...TRANSFORM_OPTIONS,
    });
    expect(actual01).toEqual({ keywords: [] });

    const actual02 = _yamlTransformation(MENU_OPTIONS, {
      ...TRANSFORM_OPTIONS,
      fileContent: "#hello #world",
      fileYAML: { keywords: ["hello", "world"] },
    });
    expect(actual02).toEqual({ keywords: ["hello", "world"] });

    const actual03 = _yamlTransformation(MENU_OPTIONS, {
      ...TRANSFORM_OPTIONS,
      fileContent: "#hello #world",
      fileYAML: { keywords: ["foo"] },
    });
    expect(actual03).toEqual({ keywords: ["hello", "world"] });

    const shouldThrow = () =>
      _yamlTransformation(
        {
          ...MENU_OPTIONS,
          merge: true,
        },
        {
          ...TRANSFORM_OPTIONS,
          fileContent: "#hi",
          fileYAML: { keywords: 42 },
        },
      );
    expect(shouldThrow).toThrow();
  });

  test("_yamlTransformation() should handle menu options when injecting topic tags", () => {
    const actual01 = _yamlTransformation(
      {
        ...MENU_OPTIONS,
        skip: true,
      },
      {
        ...TRANSFORM_OPTIONS,
        fileContent: "#hello #world",
        fileYAML: { keywords: ["foo"] },
      },
    );
    expect(actual01).toEqual({ keywords: ["foo"] });

    const actual02 = _yamlTransformation(
      {
        ...MENU_OPTIONS,
        merge: true,
      },
      {
        ...TRANSFORM_OPTIONS,
        fileContent: "#hello #world",
        fileYAML: { keywords: ["foo"] },
      },
    );
    expect(actual02).toEqual({ keywords: ["hello", "world", "foo"] });
  });

  test("run() should find all keywords and inject them into files", async () => {
    // setup
    const basePath = "./test/test_data/inject/keywords";
    const test01Path = FS.realpathSync(Path.join(basePath, "test01.md"));
    const test02Path = FS.realpathSync(Path.join(basePath, "test02.md"));
    const test01Content = FS.readFileSync(test01Path, "utf8");
    const test02Content = FS.readFileSync(test02Path, "utf8");

    // test before
    const test01YAML = $.parseFrontmatter(test01Content);
    const test02YAML = $.parseFrontmatter(test02Content);
    expect(test01YAML.keywords).toEqual(["foo"]);
    expect(test02YAML.keywords).toBeUndefined();

    // modify files
    await InjectKeywords.run({
      ...MENU_OPTIONS,
      directory: basePath,
      merge: true,
      silent: true,
    });

    const test01NewContent = FS.readFileSync(test01Path, "utf8");
    const test02NewContent = FS.readFileSync(test02Path, "utf8");
    FS.writeFileSync(test01Path, test01Content, "utf8");
    FS.writeFileSync(test02Path, test02Content, "utf8");

    // test after
    const test01NewYAML = $.parseFrontmatter(test01NewContent);
    const test02NewYAML = $.parseFrontmatter(test02NewContent);
    expect(test01NewYAML.keywords).toEqual(["hello", "world", "foo"]);
    expect(test02NewYAML.keywords).toEqual([
      "hello",
      "world",
      "another",
      "thing",
      "down",
      "here",
    ]);
  });
});
