import { describe, expect, test } from "bun:test";
import { UIUtilities as UI$ } from "#utilities";

const { _paint } = UI$.__private__;

describe("suite :: UTILITIES/UI/CONSOLE", () => {
  test("notifyUserOfChange() should notify the user of change", (): void => {
    // setup
    const originalConsoleLog = console.log;

    // test
    console.log = (...args: any[]): void => {
      const message: string = args[0];
      expect(message.length).toBeGreaterThan(0);
      expect(message.indexOf("old")).toBeGreaterThanOrEqual(0);
      expect(message.indexOf("new")).toBeGreaterThan(0);
    };

    UI$.notifyUserOfChange("old", "new");

    // cleanup
    console.log = originalConsoleLog;
  });

  test.todo("promptUser() should read text from the user");

  test("notifyUser() should formatted log text", (): void => {
    // setup
    const originalConsoleLog = console.log;

    // test
    console.log = (...args: any[]): void => {
      const message: string = args[0];
      expect(message.length).toBeGreaterThan(0);
      expect(message.indexOf("hello world")).toBeGreaterThanOrEqual(0);
    };

    UI$.notifyUser("hello world", {
      padBottom: true,
      padTop: true,
      style: UI$.TUIStyles.BOLD,
    });

    // cleanup
    console.log = originalConsoleLog;
  });

  test("_paint() should return a text style function", (): void => {
    expect(_paint(UI$.TUIStyles.BOLD)("hello world")).toContain("hello world");
    expect(_paint(UI$.TUIStyles.CYAN)("hello world")).toContain("hello world");
    expect(_paint(UI$.TUIStyles.GREEN)("hello world")).toContain("hello world");
    expect(_paint(UI$.TUIStyles.YELLOW)("hello world")).toContain(
      "hello world",
    );
    expect(_paint()("hello world")).toEqual("hello world");
  });
});
