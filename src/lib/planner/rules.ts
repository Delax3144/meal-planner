// Правила, общие для составления плана и замены блюда.
import type { RandomFn, RecipeForPlanning } from "./types";

/** Рецепт от 60 минут считаем долгим, таких в неделе не больше одного. */
const LONG_RECIPE_MINUTES = 60;
export const MAX_LONG_RECIPES = 1;

export function isLongRecipe(recipe: { cookTimeMinutes: number }): boolean {
  return recipe.cookTimeMinutes >= LONG_RECIPE_MINUTES;
}

/** На сколько приёмов хватит блюда: 3 порции на двоих → 2 приёма (4 порции). */
export function countMeals(
  recipe: { servings: number },
  peopleCount: number,
): number {
  return Math.max(1, Math.ceil(recipe.servings / peopleCount));
}

/** Рецепты без исключённых ингредиентов и не из списка запрещённых id. */
export function filterAvailable(
  recipes: RecipeForPlanning[],
  forbiddenIds: number[],
): RecipeForPlanning[] {
  const forbidden = new Set(forbiddenIds);
  return recipes.filter(
    (recipe) => !recipe.hasExcludedIngredient && !forbidden.has(recipe.id),
  );
}

/** Перемешивает копию массива (алгоритм Фишера — Йетса). */
export function shuffle<T>(items: T[], random: RandomFn): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
