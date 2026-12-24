import { describe, expect, test } from "bun:test";
import * as FS from "node:fs";
import * as Path from "node:path";
import * as $ from "#utilities";
import { ParsersUtilities as T$ } from "#utilities";

describe("suite :: UTILITIES/PARSERS/TAGS", () => {
  test("findHeuristicTags() should find topic tags in a document using a heuristic", () => {
    const document = $.formatWithEOL([
      "#topic #tag #row",
      "Hello world!",
      "Another #thing down here.",
    ]);

    expect(T$.findHeuristicTags(document)).toEqual(["#topic", "#tag", "#row"]);
  });

  test("findHeuristicTags() should find all topic tags if the heuristic fails", () => {
    const document = $.formatWithEOL([
      "#topic",
      "Hello world!",
      "Another #thing down here.",
    ]);

    expect(T$.findHeuristicTags(document)).toEqual(["#topic", "#thing"]);
  });

  test("findAllTags() should find all tags", () => {
    const cases: [string, number, string[]][] = [
      ["", 0, []],
      [
        "#hello ##world #foo-bar_baz05 # something",
        3,
        ["#hello", "##world", "#foo-bar_baz05"],
      ],
    ];
    cases.forEach(([input, count, expected]) => {
      const tags = T$.findAllTags(input);
      expect(tags.length).toEqual(count);
      expect(tags).toEqual(expected);
    });
  });

  test("removeTagDelimiters() should strip tag delimiters", () => {
    const tagsRaw = T$.findAllTags("#hello ##world #foo-bar_baz05 # something");
    const tags = T$.removeTagDelimiters(tagsRaw);
    expect(tags.length).toEqual(3);
    expect(tags).toEqual(["hello", "world", "foo-bar_baz05"]);
  });

  test("findKeywords() should find all keywords", () => {
    const kw = T$.findKeywords(
      false,
      "#hello ##world \r\n#foo-bar_baz05 # something",
    );
    expect(kw.length).toEqual(3);
    expect(kw).toEqual(["hello", "world", "foo-bar_baz05"]);
  });

  test("findAllTags() should exclude empty tags and those with only punctuation", () => {
    // setup
    const basePath = "./test/test_data/filter";
    const filePath = FS.realpathSync(Path.join(basePath, "test_tags.md"));
    const testTags = T$.findAllTags(FS.readFileSync(filePath, "utf8"));

    // test
    expect(testTags).toEqual([
      "#test",
      "#tags",
      "#a-z",
      "#nü",
      "#topic-foo",
      "#topic-bar",
      "#42,",
      "#43,",
      "#44",
      "#5.",
    ]);
  });

  test("detectTagRows() should roughly detect a row of topic tags", () => {
    // setup
    const basePath = "./test/test_data/filter";
    const filePath = FS.realpathSync(Path.join(basePath, "test_tags.md"));
    const testTagRows = T$.detectTagRows(FS.readFileSync(filePath, "utf8"));

    // test
    expect(testTagRows).toEqual([
      "#test #tags #, #&-^$* #a-z #nü",
      "Maybe we have another line of topic tags: #topic-foo #topic-bar",
    ]);
  });
});
