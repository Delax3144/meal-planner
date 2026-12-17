import { describe, expect, it } from "vitest";
import { getDefaultWeek, getWeekStart } from "./week";

describe("getWeekStart", () => {
  it("считает понедельник текущей и следующей недели", () => {
    expect(getWeekStart("current", "2026-12-20")).toBe("2026-12-14");
    expect(getWeekStart("next", "2026-12-28")).toBe("2027-01-04");
  });
});

describe("getDefaultWeek", () => {
  it("показывает текущую неделю, если на неё есть план", () => {
    expect(getDefaultWeek("2026-12-20", true)).toBe("current");
  });

  it.each([
    ["понедельник", "2026-12-14", "current"],
    ["четверг", "2026-12-17", "current"],
    ["пятница", "2026-12-18", "next"],
    ["суббота", "2026-12-19", "next"],
    ["воскресенье", "2026-12-20", "next"],
  ])("без плана, %s", (_, today, expected) => {
    expect(getDefaultWeek(today, false)).toBe(expected);
  });
});
