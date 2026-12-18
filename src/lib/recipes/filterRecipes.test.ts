import { describe, expect, it } from "vitest";
import { filterRecipes, NO_FILTERS, type RecipeFilters } from "./filterRecipes";

const recipes = [
  { title: "Тушёная капуста", cookTimeMinutes: 30, category: "MAIN", protein: "BEEF", isFavorite: true },
  { title: "Грибной суп", cookTimeMinutes: 31, category: "SOUP", protein: "VEGETARIAN", isFavorite: false },
  { title: "Драники", cookTimeMinutes: 40, category: "MAIN", protein: "VEGETARIAN", isFavorite: true },
] as const;

function titles(filters: Partial<RecipeFilters>): string[] {
  return filterRecipes([...recipes], { ...NO_FILTERS, ...filters }).map(({ title }) => title);
}

describe("filterRecipes", () => {
  it("без фильтров показывает всё", () => {
    expect(titles({})).toHaveLength(3);
  });

  it("ищет по части названия, регистр и ё/е не важны", () => {
    expect(titles({ search: " ТУШЕНАЯ " })).toEqual(["Тушёная капуста"]);
  });

  it("фильтрует по виду блюда", () => {
    expect(titles({ kind: "SOUP" })).toEqual(["Грибной суп"]);
    expect(titles({ kind: "VEGETARIAN" })).toEqual(["Грибной суп", "Драники"]);
  });

  it("«до 30 минут» включает ровно 30", () => {
    expect(titles({ onlyQuick: true })).toEqual(["Тушёная капуста"]);
  });

  it("складывает фильтры: подойти нужно под все", () => {
    expect(titles({ kind: "VEGETARIAN", onlyFavorites: true })).toEqual(["Драники"]);
    expect(titles({ kind: "BEEF", search: "суп" })).toEqual([]);
  });
});
