import { describe, expect, test } from "bun:test";
import * as FS from "node:fs";
import * as Path from "node:path";
import { InjectTitle } from "#command-inject-title";
import * as $ from "#utilities";

const { _yamlTransformation } = InjectTitle.__private__;

const MENU_OPTIONS = Object.freeze({
  directory: "",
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

describe("suite :: COMMANDS/INJECT_TITLE/INJECT_TITLE", () => {
  test("_yamlTransformation() should inject a title into a YAML object", () => {
    const actual01 = _yamlTransformation(MENU_OPTIONS, {
      ...TRANSFORM_OPTIONS,
    });
    expect(actual01).toEqual({ title: "" });

    const actual02 = _yamlTransformation(MENU_OPTIONS, {
      ...TRANSFORM_OPTIONS,
      fileContent: "# Hello World",
    });
    expect(actual02).toEqual({ title: "Hello World" });

    const actual03 = _yamlTransformation(MENU_OPTIONS, {
      ...TRANSFORM_OPTIONS,
      fileContent: "Hello World",
      fileYAML: { title: "Foo Bar Baz" },
    });
    expect(actual03).toEqual({ title: "Foo Bar Baz" });

    const actual04 = _yamlTransformation(MENU_OPTIONS, {
      ...TRANSFORM_OPTIONS,
      fileContent: "# Hello World",
      fileYAML: { title: "Foo Bar Baz" },
    });
    expect(actual04).toEqual({ title: "Hello World" });
  });

  test("_yamlTransformation() should handle menu options when injecting a title", () => {
    const actual = _yamlTransformation(
      {
        ...MENU_OPTIONS,
        skip: true,
      },
      {
        ...TRANSFORM_OPTIONS,
        fileContent: "# Hello World",
        fileYAML: { title: "Foo Bar Baz" },
      },
    );
    expect(actual).toEqual({ title: "Foo Bar Baz" });
  });

  test("run() should inject titles into all files", async () => {
    // setup
    const basePath = "./test/test_data/inject/title";
    const test01Path = FS.realpathSync(Path.join(basePath, "test01.md"));
    const test02Path = FS.realpathSync(Path.join(basePath, "test02.md"));
    const test01Content = FS.readFileSync(test01Path, "utf8");
    const test02Content = FS.readFileSync(test02Path, "utf8");

    // test before
    const test01YAML = $.parseFrontmatter(test01Content);
    const test02YAML = $.parseFrontmatter(test02Content);
    expect(test01YAML.title).toEqual("My Test");
    expect(test02YAML.title).toBeUndefined();

    // modify files
    await InjectTitle.run({
      ...MENU_OPTIONS,
      directory: basePath,
      silent: true,
    });

    const test01NewContent = FS.readFileSync(test01Path, "utf8");
    const test02NewContent = FS.readFileSync(test02Path, "utf8");
    FS.writeFileSync(test01Path, test01Content, "utf8");
    FS.writeFileSync(test02Path, test02Content, "utf8");

    // test after
    const test01NewYAML = $.parseFrontmatter(test01NewContent);
    const test02NewYAML = $.parseFrontmatter(test02NewContent);
    expect(test01NewYAML.title).toEqual("Hello World 01");
    expect(test02NewYAML.title).toEqual("Hello World 02");
  });
});
