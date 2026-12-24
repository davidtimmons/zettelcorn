import { describe, expect, test } from "bun:test";
import { HelpersUtilities as H$ } from "#utilities";

describe("suite :: UTILITIES/HELPERS/FUNCTIONAL", () => {
  test("composeFunctions() should compose functions", () => {
    const addOne = (x: number) => x + 1;

    const actual01 = H$.composeFunctions()
      .apply(addOne)
      .apply(addOne)
      .applyIf(true, addOne)
      .applyIf(false, addOne);

    expect(() => actual01.result).toThrow();
    expect(actual01.compose(0)).toEqual(3);

    const actual02 = H$.composeFunctions(0)
      .apply(addOne)
      .apply(addOne)
      .applyIf(true, addOne)
      .applyIf(false, addOne);

    expect(actual02.result).toEqual(3);
    expect(actual02.compose(0)).toEqual(3);
  });

  test("composeFunctions() should not calculate the result if there was no argument", () => {
    const getValue = (obj: any) => obj.key1.key2;

    const actual = H$.composeFunctions()
      .apply(getValue)
      .apply(getValue)
      .compose;

    expect(typeof actual).toEqual("function");
  });

  test("identity() should return the argument identity", () => {
    expect(H$.identity("hello")).toEqual("hello");
  });

  test("doIf() should return either function depending on the condition", () => {
    const mayPass = (x: number) => {
      expect(x).toEqual(42);
    };
    const willPass = () => {
      expect(true).toBe(true);
    };
    const willFail = () => {
      expect(false).toBe(true);
    };

    H$.doIf(true, willPass, willFail)();
    H$.doIf(false, willFail, willPass)();
    H$.doIf(true, mayPass, willFail)(42);
  });

  test("doOnlyIf() should return a single function depending on the condition", () => {
    const mayPass = (x: number) => {
      expect(x).toEqual(42);
    };
    const willPass = () => {
      expect(true).toBe(true);
    };
    const willFail = () => {
      expect(false).toBe(true);
    };

    H$.doOnlyIf(true, willPass)();
    H$.doOnlyIf(false, willFail)();
    H$.doOnlyIf(true, mayPass)(42);
  });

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
});
