import { describe, expect, it } from "vitest";
import { isoToDate } from "../dates";
import { buildDays, getAverageCookTime } from "./planView";

const soup = {
  id: 1,
  recipe: { id: 10, title: "Суп", cookTimeMinutes: 30, imageUrl: null },
};

describe("buildDays", () => {
  const days = buildDays([
    { id: 1, date: isoToDate("2026-12-21"), mealType: "LUNCH", plannedDish: null },
    { id: 2, date: isoToDate("2026-12-21"), mealType: "DINNER", plannedDish: soup },
    { id: 3, date: isoToDate("2026-12-22"), mealType: "LUNCH", plannedDish: soup },
  ]);

  it("группирует приёмы по дням", () => {
    expect(days.map((day) => [day.date, day.meals.length])).toEqual([
      ["2026-12-21", 2],
      ["2026-12-22", 1],
    ]);
  });

  it("остатки — это все приёмы блюда, кроме первого", () => {
    expect(days[0].meals[0].dish).toBeNull();
    expect(days[0].meals[1].dish?.isLeftover).toBe(false);
    expect(days[1].meals[0].dish?.isLeftover).toBe(true);
  });
});

describe("getAverageCookTime", () => {
  it("округляет среднее, а для пустого плана возвращает 0", () => {
    const dishes = [30, 45, 20].map((cookTimeMinutes) => ({ recipe: { cookTimeMinutes } }));
    expect(getAverageCookTime(dishes)).toBe(32);
    expect(getAverageCookTime([])).toBe(0);
  });
});
