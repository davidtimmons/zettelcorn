import { describe, expect, test } from "bun:test";
import { ParsersUtilities as TE$ } from "#utilities";

describe("suite :: UTILITIES/PARSERS/TOKEN_EXPRESSION", () => {
  test("hasTokenExp() should determine if a pattern contains a token", () => {
    expect(TE$.hasTokenExp("")).toEqual(false);
    expect(TE$.hasTokenExp("{")).toEqual(false);
    expect(TE$.hasTokenExp("}")).toEqual(false);
    expect(TE$.hasTokenExp("}{")).toEqual(false);
    expect(TE$.hasTokenExp("abc}def{ghi")).toEqual(false);
    expect(TE$.hasTokenExp("abc}defghi")).toEqual(false);
    expect(TE$.hasTokenExp("abcdef{ghi")).toEqual(false);
    expect(TE$.hasTokenExp("abc{def}ghi")).toEqual(true);
  });

  test("extractTokens() should find all tokens within a string", () => {
    const tokenList = {
      "{id}": { id: "id", pattern: 123 },
      "{test}": { id: "test", pattern: 456 },
      "{hello}": { id: "hello", pattern: "world" },
      "{world}": { id: "world", pattern: null },
    };

    expect(TE$.extractTokens(tokenList, "")).toEqual({});
    expect(TE$.extractTokens(tokenList, "{deno}")).toEqual({});
    expect(TE$.extractTokens(tokenList, "{id}")).toEqual({
      "{id}": { id: "id", pattern: 123 },
    });
    expect(TE$.extractTokens(tokenList, "{hello}")).toEqual({
      "{hello}": { id: "hello", pattern: "world" },
    });
    expect(TE$.extractTokens(tokenList, " {id}\n-{test} ")).toEqual({
      "{id}": { id: "id", pattern: 123 },
      "{test}": { id: "test", pattern: 456 },
    });
  });

  test("identifyBracket() should identify bracket and non-bracket characters", () => {
    expect(TE$.identifyBracket("{")).toEqual(TE$.TTokenExpBracket.LeftBracket);
    expect(TE$.identifyBracket("}")).toEqual(TE$.TTokenExpBracket.RightBracket);
    expect(TE$.identifyBracket("a")).toEqual(TE$.TTokenExpBracket.Other);
    expect(TE$.identifyBracket("")).toEqual(TE$.TTokenExpBracket.Other);
  });

  test("generateTemplateStrFromTokenExp() should generate an interpolated string", () => {
    expect(
      TE$.generateTemplateStrFromTokenExp("x", "{id}-{title}-words.md"),
    ).toEqual("`${x['id']}-${x['title']}-words.md`");

    expect(
      TE$.generateTemplateStrFromTokenExp("x", "words-{id}-{title}"),
    ).toEqual("`words-${x['id']}-${x['title']}`");

    expect(
      TE$.generateTemplateStrFromTokenExp("x", "words-{-words.md"),
    ).toEqual("`words--words.md`");

    expect(
      TE$.generateTemplateStrFromTokenExp("x", "words-}-words.md"),
    ).toEqual("`words--words.md`");
  });

  test("generateGetterFromTokenExp() should generate a getter for a token expression", () => {
    const data = { id: 123 };
    const get = TE$.generateGetterFromTokenExp("this-{id}.md");
    expect(get(data)).toEqual("this-123.md");
  });
});
