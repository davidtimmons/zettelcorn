import { describe, expect, test } from "bun:test";
import * as $ from "#utilities";
import { ParsersUtilities as Y$ } from "#utilities";

describe("suite :: UTILITIES/PARSERS/YAML_FRONTMATTER", () => {
  test("getDelimiterPositions() should get frontmatter delimiter positions", () => {
    expect(Y$.getDelimiterPositions("")).toEqual([-1, -1]);
    expect(Y$.getDelimiterPositions("---")).toEqual([0, -1]);
    expect(Y$.getDelimiterPositions("--- ---")).toEqual([0, 4]);
  });

  test("hasFrontmatter() should determine if a file has frontmatter", () => {
    const cases: [boolean, boolean][] = [
      [Y$.hasFrontmatter("--- hello world ---"), true],
      [Y$.hasFrontmatter("------"), true],
      [Y$.hasFrontmatter("---"), false],
      [Y$.hasFrontmatter(""), false],
    ];
    cases.forEach(([actual, expected]) => {
      expect(actual).toEqual(expected);
    });
  });

  test("parseYAML() should parse YAML content", () => {
    expect(Y$.parseYAML("hello: world")).toEqual({ hello: "world" });
  });

  test("extractFrontmatter() should extract Markdown frontmatter", () => {
    let actual = Y$.extractFrontmatter("---id: 123---");
    expect(actual).toEqual("id: 123");

    actual = Y$.extractFrontmatter("---id: 123");
    expect(actual).toEqual("");

    actual = Y$.extractFrontmatter("id: 123---");
    expect(actual).toEqual("");

    actual = Y$.extractFrontmatter("-id: 123---");
    expect(actual).toEqual("");

    actual = Y$.extractFrontmatter("---id: 123--");
    expect(actual).toEqual("");

    actual = Y$.extractFrontmatter("");
    expect(actual).toEqual("");

    actual = Y$.extractFrontmatter("id: 123");
    expect(actual).toEqual("");
  });

  test("parseFrontmatter() should parse YAML from Markdown frontmatter", () => {
    let actual = Y$.parseFrontmatter("---id: 123---");
    expect(actual).toEqual({ id: 123 });

    actual = Y$.parseFrontmatter('---id: 123\ntitle: "My Title"---');
    expect(actual).toEqual({ id: 123, title: "My Title" });

    actual = Y$.parseFrontmatter("");
    expect(actual).toEqual({});
  });

  test("convertYAMLtoText() should convert a YAML object to text", () => {
    expect(
      Y$.convertYAMLtoText({
        id: 123,
        title: "My Title",
        keywords: ["alpha", "numeric", "!!"],
      }),
    ).toEqual(
      [
        "id: 123",
        "title: My Title",
        "keywords:",
        "  - alpha",
        "  - numeric",
        "  - '!!'",
        "",
      ].join("\n"),
    );
  });

  test("convertYAMLtoFrontmatter() should convert a YAML object to frontmatter", () => {
    expect(
      Y$.convertYAMLtoFrontmatter({
        id: 123,
        title: "My Title",
        keywords: ["alpha", "numeric", "!!"],
      }),
    ).toEqual(
      $.formatWithEOL([
        "---",
        "id: 123",
        "title: My Title",
        "keywords:",
        "  - alpha",
        "  - numeric",
        "  - '!!'",
        "---",
      ]),
    );
  });

  test("removeFrontmatter() should remove YAML frontmatter from a file", () => {
    expect(Y$.removeFrontmatter("--- ---\r\nHello world")).toEqual(
      "Hello world",
    );
    expect(Y$.removeFrontmatter("\r\n---Hello world")).toEqual(
      "\r\n---Hello world",
    );
  });

  test("prependFrontmatter() should prepend frontmatter to a file", () => {
    const yaml = { id: 123, title: "Hello World" };
    const fileContent = "---\r\nidentifier: 456\r\n---\r\nMy Zettel\r\n";
    const actual = Y$.prependFrontmatter(fileContent, yaml);
    const expected = $.formatWithEOL([
      "---",
      "id: 123",
      "title: Hello World",
      "---",
      "My Zettel",
      "",
    ]);

    expect(actual).toEqual(expected);
  });
});
