import { describe, expect, test } from "bun:test";
import * as FS from "node:fs";
import * as Path from "node:path";
import { InjectId } from "#command-inject-id";
import * as $ from "#utilities";

const { _yamlTransformation } = InjectId.__private__;

const MENU_OPTIONS = Object.freeze({
  directory: "",
  markdown: false,
  merge: false,
  recursive: false,
  regex: /\d{14}/,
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

describe("suite :: COMMANDS/INJECT_ID/INJECT_ID", () => {
  test("_yamlTransformation() should inject an ID into a YAML object", () => {
    const actual01 = _yamlTransformation(MENU_OPTIONS, {
      ...TRANSFORM_OPTIONS,
    });
    expect(actual01).toEqual({ id: null });

    const actual02 = _yamlTransformation(MENU_OPTIONS, {
      ...TRANSFORM_OPTIONS,
      fileContent: "12345678987654",
    });
    expect(actual02).toEqual({ id: 12345678987654 });

    const actual03 = _yamlTransformation(MENU_OPTIONS, {
      ...TRANSFORM_OPTIONS,
      fileContent: "12345678987654",
      fileYAML: { id: 123 },
    });
    expect(actual03).toEqual({ id: 12345678987654 });

    const actual04 = _yamlTransformation(MENU_OPTIONS, {
      ...TRANSFORM_OPTIONS,
      fileContent: "",
      fileYAML: { id: 123 },
    });
    expect(actual04).toEqual({ id: 123 });

    const actual05 = _yamlTransformation(MENU_OPTIONS, {
      ...TRANSFORM_OPTIONS,
      fileContent: "---\r\nid: 12345678987654\r\n---\r\n98765432123456",
    });
    expect(actual05).toEqual({ id: 98765432123456 });
  });

  test("_yamlTransformation() should handle menu options when injecting an ID", () => {
    const actual = _yamlTransformation(
      {
        ...MENU_OPTIONS,
        skip: true,
      },
      {
        ...TRANSFORM_OPTIONS,
        fileContent: "12345678987654",
        fileYAML: { id: 123 },
      },
    );
    expect(actual).toEqual({ id: 123 });
  });

  test("run() should inject IDs into all files", async () => {
    // setup
    const basePath = "./test/test_data/inject/id";
    const test01Path = FS.realpathSync(Path.join(basePath, "test01.md"));
    const test02Path = FS.realpathSync(Path.join(basePath, "test02.md"));
    const test03Path = FS.realpathSync(Path.join(basePath, "test03.md"));
    const test01Content = FS.readFileSync(test01Path, "utf8");
    const test02Content = FS.readFileSync(test02Path, "utf8");
    const test03Content = FS.readFileSync(test03Path, "utf8");

    // test before
    const test01YAML = $.parseFrontmatter(test01Content);
    const test02YAML = $.parseFrontmatter(test02Content);
    const test03YAML = $.parseFrontmatter(test03Content);
    expect(test01YAML.id).toEqual(78987654321234);
    expect(test02YAML).toEqual({});
    expect(test03YAML).toEqual({});

    // modify files
    await InjectId.run({
      ...MENU_OPTIONS,
      directory: basePath,
      silent: true,
    });

    const test01NewContent = FS.readFileSync(test01Path, "utf8");
    const test02NewContent = FS.readFileSync(test02Path, "utf8");
    const test03NewContent = FS.readFileSync(test03Path, "utf8");
    FS.writeFileSync(test01Path, test01Content, "utf8");
    FS.writeFileSync(test02Path, test02Content, "utf8");
    FS.writeFileSync(test03Path, test03Content, "utf8");

    // test after
    const test01NewYAML = $.parseFrontmatter(test01NewContent);
    const test02NewYAML = $.parseFrontmatter(test02NewContent);
    const test03NewYAML = $.parseFrontmatter(test03NewContent);
    expect(test01NewYAML.id).toEqual(45678987654321);
    expect(test02NewYAML.id).toEqual(12345678987654);
    expect(test03NewYAML.id).toEqual(null);
  });
});
