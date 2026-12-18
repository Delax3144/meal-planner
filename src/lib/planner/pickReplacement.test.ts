import { describe, expect, it } from "vitest";
import { pickReplacement, type ReplacementInput } from "./pickReplacement";
import { createSeededRandom } from "./seededRandom";
import type { RecipeForPlanning } from "./types";

function recipe(
  id: number,
  changes: Partial<RecipeForPlanning> = {},
): RecipeForPlanning {
  return {
    id,
    cookTimeMinutes: 30,
    servings: 4,
    hasExcludedIngredient: false,
    category: "MAIN",
    protein: "VEGETARIAN",
    isFavorite: false,
    ...changes,
  };
}

function input(
  recipes: RecipeForPlanning[],
  changes: Partial<ReplacementInput> = {},
): ReplacementInput {
  return {
    recipes,
    peopleCount: 2,
    meals: 2,
    forbiddenRecipeIds: [],
    otherLongRecipeCount: 0,
    preferences: { maxCookTimeMinutes: null, excludedProteins: [] },
    ...changes,
  };
}

/** Все рецепты, которые функция выбрала за 100 разных случайных запусков. */
function pickedIds(data: ReplacementInput): number[] {
  const ids = new Set<number>();
  for (let seed = 0; seed < 100; seed++) {
    const picked = pickReplacement(data, createSeededRandom(seed));
    if (picked) ids.add(picked.id);
  }
  return [...ids].sort((a, b) => a - b);
}

describe("pickReplacement", () => {
  it("не берёт запрещённые и исключённые рецепты, остальные выбирает случайно", () => {
    const recipes = [
      recipe(1),
      recipe(2, { hasExcludedIngredient: true }),
      recipe(3),
      recipe(4),
    ];
    expect(pickedIds(input(recipes, { forbiddenRecipeIds: [1] }))).toEqual([3, 4]);
  });

  it("предпочитает рецепт с тем же числом приёмов", () => {
    const recipes = [
      recipe(1, { servings: 2 }),
      recipe(2, { servings: 4 }),
      recipe(3, { servings: 8 }),
    ];
    expect(pickedIds(input(recipes))).toEqual([2]);
  });

  it("берёт рецепт другого размера, если такого же нет", () => {
    expect(pickedIds(input([recipe(1, { servings: 8 })]))).toEqual([1]);
  });

  it("не добавляет второй долгий рецепт", () => {
    const recipes = [recipe(1, { cookTimeMinutes: 90 }), recipe(2)];
    expect(pickedIds(input(recipes, { otherLongRecipeCount: 1 }))).toEqual([2]);
    expect(pickedIds(input(recipes, { otherLongRecipeCount: 0 }))).toEqual([1, 2]);
  });

  it("учитывает время и виды мяса из настроек", () => {
    const recipes = [
      recipe(1, { cookTimeMinutes: 45 }),
      recipe(2, { protein: "PORK" }),
      recipe(3),
    ];
    const preferences = { maxCookTimeMinutes: 30, excludedProteins: ["PORK" as const] };
    expect(pickedIds(input(recipes, { preferences }))).toEqual([3]);
  });

  it("возвращает null, если заменить не на что", () => {
    expect(pickReplacement(input([]))).toBeNull();
    expect(
      pickReplacement(input([recipe(1)], { forbiddenRecipeIds: [1] })),
    ).toBeNull();
  });
});
