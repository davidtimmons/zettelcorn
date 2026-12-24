import { describe, expect, test } from "bun:test";
import { HelpersUtilities as H$ } from "#utilities";

describe("suite :: UTILITIES/HELPERS/TIME", () => {
  test("getYear() should return the year", () => {
    const date = new Date();
    const year = date.getFullYear();
    expect(H$.getYear(date)).toEqual(year);
  });

  test("getMonth() should return the month", () => {
    const date = new Date();
    const month = 1 + date.getMonth(); // JS months are 0-indexed.
    expect(H$.getMonth(date)).toEqual(month);
  });

  test("getDay() should return the day", () => {
    const date = new Date();
    const day = date.getDate();
    expect(H$.getDay(date)).toEqual(day);
  });

  test("getHour() should return the hour", () => {
    const date = new Date();
    const hour = date.getHours();
    expect(H$.getHour(date)).toEqual(hour);
  });

  test("getMinute() should return the minutes", () => {
    const date = new Date();
    const minute = date.getMinutes();
    expect(H$.getMinute(date)).toEqual(minute);
  });

  test("getSecond() should return the seconds", () => {
    const date = new Date();
    const second = date.getSeconds();
    expect(H$.getSecond(date)).toEqual(second);
  });

  test("getTimestamp() should return a numeric timestamp based on the pattern %Y%m%d%H%M%S", () => {
    const timestamp = H$.getTimestamp();
    expect(timestamp).toBeGreaterThanOrEqual(2020_09_07_17_46_14);
    expect(timestamp).toBeLessThan(9999_12_31_23_59_59);
  });
});
