import { describe, expect, test } from "bun:test";
import {
  FileSystemUtilities as FS$,
  HelpersUtilities as H$,
} from "#utilities";

describe("suite :: UTILITIES/HELPERS/GENERIC", () => {
  test("isObjectLiteral() should check if the argument is an object", () => {
    const cases: [unknown, boolean][] = [
      [{}, true],
      [[], false],
      [null, false],
      [5, false],
      ["peach", false],
      [true, false],
      [undefined, false],
    ];
    cases.forEach(([input, expected]) => {
      expect(H$.isObjectLiteral(input)).toEqual(expected);
    });
  });

  test("isEmpty() should check if the argument is empty", () => {
    const cases: [unknown, boolean][] = [
      [null, true],
      [undefined, true],
      ["", true],
      [NaN, true],
      [[], true],
      [{}, true],
      ["peach", false],
      [[1, 2, 3], false],
      [{ hello: "world" }, false],
    ];
    cases.forEach(([input, expected]) => {
      expect(H$.isEmpty(input)).toEqual(expected);
    });
  });

  test("dasherize() should replace spaces with dashes", (): void => {
    let actual = H$.dasherize("hello world and hi there");
    expect(actual).toEqual("hello-world-and-hi-there");

    actual = H$.dasherize("");
    expect(actual).toEqual("");
  });

  test("proxyPrintOnAccess() should inject pretty print into a dictionary object", () => {
    const actual = H$.proxyPrintOnAccess({
      number: 42,
      boolean: true,
      array: ["hello", "world"],
      null: null,
      map: {
        a: 1,
        b: "peach",
        c: true,
        d: {
          e: 2,
          f: 3,
          g: {
            h: 4,
            i: 5,
          },
        },
      },
    });

    expect(actual.number).toEqual("42");
    expect(actual.boolean).toEqual("true");
    expect(actual.array).toEqual("hello,world");
    expect(actual.null).toEqual("null");
    expect(actual.map).toEqual("a=1,b=peach,c=true,e=2,f=3,h=4,i=5");
  });

  test("findFirstExample() should find the first example", () => {
    const filler: FS$.TReadResult = {
      fileContent: "",
      fileName: "",
      meta: false,
      path: "",
      yaml: {},
    };

    const list: FS$.TReadResult[] = [
      {} as FS$.TReadResult,
      { ...filler, fileName: "match", meta: true },
      { ...filler, fileName: "no match" },
    ];

    const predicate = (arg: FS$.TReadResult) => arg.fileName === "match";
    const firstExample = H$.findFirstExample(list, predicate);
    expect(firstExample?.meta).toEqual(true);
  });

  test("toError() should normalize unknown values into an Error", () => {
    const existing = new TypeError("foo");
    expect(H$.toError(existing)).toBe(existing);

    const fromString = H$.toError("something failed");
    expect(fromString).toBeInstanceOf(Error);
    expect(fromString.message).toEqual("something failed");

    const fromNumber = H$.toError(404);
    expect(fromNumber).toBeInstanceOf(Error);
    expect(fromNumber.message).toEqual("404");
  });
});
