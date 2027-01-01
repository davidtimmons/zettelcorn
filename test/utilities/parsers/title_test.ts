import { describe, expect, test } from "bun:test";
import * as $ from "#utilities";
import { ParsersUtilities as T$ } from "#utilities";

describe("suite :: UTILITIES/PARSERS/TITLE", () => {
  test("findH1Title() should find the H1 Markdown title in a document", () => {
    expect(T$.findH1Title("")).toEqual("");
    expect(T$.findH1Title("## Hello World")).toEqual("");
    expect(T$.findH1Title("   # Hello World")).toEqual("");

    expect(
      T$.findH1Title(
        $.formatWithEOL([
          "# This is an H1 title.",
          "This is some text.",
          "Another #thing down here.",
        ]),
      ),
    ).toEqual("# This is an H1 title.");

    expect(
      T$.findH1Title(
        $.formatWithEOL([
          "#   ",
          "This is some text.",
          "     # This is another H1 title.    ",
          "Another #thing down here.",
        ]),
      ),
    ).toEqual("# This is another H1 title.");
  });

  test("removeTitleDelimiter() should strip the title delimiter", () => {
    expect(T$.removeTitleDelimiter("")).toEqual("");
    expect(T$.removeTitleDelimiter("#")).toEqual("");
    expect(T$.removeTitleDelimiter("# Hello World")).toEqual("Hello World");
    expect(T$.removeTitleDelimiter("   # HI!!   ")).toEqual("HI!!");
  });

  test("findTitle() should get the formatted document title", () => {
    expect(T$.findTitle("")).toEqual("");
    expect(T$.findTitle("#     Hello World   ")).toEqual("Hello World");
  });
});
