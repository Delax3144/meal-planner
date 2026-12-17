import { describe, expect, it } from "vitest";
import { formatPeople, formatQuantity, formatWeekday, formatWeekRange } from "./format";

describe("formatQuantity", () => {
  it.each([
    [999, "G", "999 г"],
    [1000, "G", "1 кг"],
    [1200, "G", "1,2 кг"],
    [1500, "ML", "1,5 л"],
    [0.5, "PCS", "0,5 шт."],
  ] as const)("%d %s → %s", (quantity, unit, expected) => {
    expect(formatQuantity(quantity, unit)).toBe(expected);
  });
});

describe("даты", () => {
  // Intl ставит вокруг тире особые узкие пробелы, для сравнения меняем их на обычные.
  const normalize = (text: string) => text.replace(/\s/g, " ");

  it("неделя внутри месяца и на стыке месяцев", () => {
    expect(normalize(formatWeekRange("2026-12-21"))).toBe("21–27 декабря");
    expect(normalize(formatWeekRange("2026-12-28"))).toMatch(/^28 декабря.*–.*3 января/);
  });

  it("день недели с заглавной буквы", () => {
    expect(formatWeekday("2026-12-21", "long")).toBe("Понедельник");
    expect(formatWeekday("2026-12-21", "short")).toBe("Пн");
  });
});

describe("formatPeople", () => {
  it("знает короткие формы и обычную", () => {
    expect(formatPeople(2)).toBe("На двоих");
    expect(formatPeople(5)).toBe("На 5 человек");
  });
});
