import { describe, expect, it } from "vitest";
import { addDays, dateToIso, getMonday, getToday, isMonday, isoToDate } from "./dates";

describe("dates", () => {
  it("превращает строку в Date и обратно без сдвига", () => {
    expect(dateToIso(isoToDate("2026-12-21"))).toBe("2026-12-21");
  });

  it("прибавляет дни через границу года и перевод часов", () => {
    expect(addDays("2026-12-28", 7)).toBe("2027-01-04");
    expect(addDays("2026-03-28", 2)).toBe("2026-03-30"); // 29 марта перевод часов
    expect(addDays("2026-12-21", -7)).toBe("2026-12-14");
  });

  it("находит понедельник недели", () => {
    expect(getMonday("2026-12-21")).toBe("2026-12-21"); // понедельник
    expect(getMonday("2026-12-24")).toBe("2026-12-21"); // четверг
    expect(getMonday("2026-12-27")).toBe("2026-12-21"); // воскресенье
    expect(isMonday("2026-12-21")).toBe(true);
    expect(isMonday("2026-12-22")).toBe(false);
  });

  it("берёт сегодняшнюю дату по Варшаве, а не по UTC", () => {
    // 23:30 по UTC — в Варшаве уже следующий день.
    expect(getToday(new Date("2026-12-20T23:30:00Z"))).toBe("2026-12-21");
    expect(getToday(new Date("2026-07-20T22:30:00Z"))).toBe("2026-07-21");
  });
});
