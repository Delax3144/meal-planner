// Правила, общие для составления плана и замены блюда.
import type { Protein } from "../recipes/types";
import type { Preferences, RandomFn, RecipeForPlanning } from "./types";

/** Рецепт от 60 минут считаем долгим, таких в неделе не больше одного. */
const LONG_RECIPE_MINUTES = 60;
export const MAX_LONG_RECIPES = 1;

/** Любимый рецепт попадает в план вдвое охотнее обычного. */
const FAVORITE_WEIGHT = 2;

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

/** Подходит ли рецепт под настройки: время, вид мяса, исключённые продукты. */
export function matchesPreferences(
  recipe: RecipeForPlanning,
  { maxCookTimeMinutes, excludedProteins }: Preferences,
): boolean {
  if (recipe.hasExcludedIngredient) return false;
  if (maxCookTimeMinutes !== null && recipe.cookTimeMinutes > maxCookTimeMinutes) {
    return false;
  }
  return !isProteinExcluded(recipe.protein, excludedProteins);
}

function isProteinExcluded(protein: Protein, excluded: Protein[]): boolean {
  // В MIXED несколько видов мяса, и каких именно, мы не знаем. Поэтому
  // не рискуем: исключён хотя бы один вид — такое блюдо не берём.
  if (protein === "MIXED") return excluded.length > 0;
  return excluded.includes(protein);
}

/** Рецепты, которые подходят под настройки и не входят в список запрещённых id. */
export function filterAvailable(
  recipes: RecipeForPlanning[],
  forbiddenIds: number[],
  preferences: Preferences,
): RecipeForPlanning[] {
  const forbidden = new Set(forbiddenIds);
  return recipes.filter(
    (recipe) => matchesPreferences(recipe, preferences) && !forbidden.has(recipe.id),
  );
}

/**
 * Перемешивает рецепты, но любимые чаще оказываются в начале.
 * Каждый рецепт получает случайное число от 0 до 1. Корень (степень 1/вес)
 * приближает число к 1, поэтому рецепт с весом 2 выигрывает вдвое чаще.
 */
export function shuffleRecipes(
  recipes: RecipeForPlanning[],
  random: RandomFn,
): RecipeForPlanning[] {
  return recipes
    .map((recipe) => ({
      recipe,
      score: random() ** (1 / (recipe.isFavorite ? FAVORITE_WEIGHT : 1)),
    }))
    .sort((a, b) => b.score - a.score)
    .map(({ recipe }) => recipe);
}
