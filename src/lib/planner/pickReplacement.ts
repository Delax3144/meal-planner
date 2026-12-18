import {
  countMeals,
  filterAvailable,
  isLongRecipe,
  MAX_LONG_RECIPES,
  shuffleRecipes,
} from "./rules";
import type { Preferences, RandomFn, RecipeForPlanning } from "./types";

export type ReplacementInput = {
  recipes: RecipeForPlanning[];
  peopleCount: number;
  /** Сколько приёмов занимает блюдо, которое меняем. */
  meals: number;
  /** Рецепты, которые брать нельзя: уже в плане или были на прошлой неделе. */
  forbiddenRecipeIds: number[];
  /** Сколько долгих рецептов в плане, не считая заменяемого блюда. */
  otherLongRecipeCount: number;
  preferences: Preferences;
};

/** Выбирает случайную замену блюду или null, если подходящих рецептов нет. */
export function pickReplacement(
  input: ReplacementInput,
  random: RandomFn = Math.random,
): RecipeForPlanning | null {
  const canAddLong = input.otherLongRecipeCount < MAX_LONG_RECIPES;
  const candidates = shuffleRecipes(
    filterAvailable(input.recipes, input.forbiddenRecipeIds, input.preferences),
    random,
  ).filter((recipe) => canAddLong || !isLongRecipe(recipe));

  // Блюдо на 2 приёма лучше менять на блюдо, которое и в оригинале на 2 приёма.
  // Если такого нет, берём любое: порции пересчитает тот, кто вызвал функцию.
  return (
    candidates.find(
      (recipe) => countMeals(recipe, input.peopleCount) === input.meals,
    ) ??
    candidates[0] ??
    null
  );
}
