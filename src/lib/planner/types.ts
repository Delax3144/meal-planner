// Типы планировщика. Они намеренно не зависят от Prisma: логика плана ничего
// не знает о базе, поэтому её легко тестировать на обычных объектах.

import type { Category, Protein } from "../recipes/types";

export type MealType = "LUNCH" | "DINNER";

/** Всё, что планировщику нужно знать о рецепте. */
export type RecipeForPlanning = {
  id: number;
  cookTimeMinutes: number;
  /** Порции в оригинале рецепта. */
  servings: number;
  /** true, если в составе есть хотя бы один исключённый ингредиент. */
  hasExcludedIngredient: boolean;
  category: Category;
  protein: Protein;
  isFavorite: boolean;
};

/** Пожелания из настроек. */
export type Preferences = {
  /** null — без ограничения. */
  maxCookTimeMinutes: number | null;
  excludedProteins: Protein[];
};

export type PlanInput = {
  recipes: RecipeForPlanning[];
  peopleCount: number;
  /** id рецептов из выбранного плана прошлой недели: их не повторяем. */
  lastWeekRecipeIds: number[];
  preferences: Preferences;
};

/** Блюдо в плане: что готовим, на сколько порций и в какие приёмы едим. */
export type PlannedDishDraft = {
  recipeId: number;
  servings: number;
  /** Номера приёмов, от 0 (обед понедельника) до 13 (ужин воскресенья). */
  slotIndexes: number[];
};

/** Один приём пищи. */
export type SlotDraft = {
  /** 0 — понедельник, 6 — воскресенье. */
  dayIndex: number;
  mealType: MealType;
  /** Номер блюда в массиве dishes или null, если приём пустой. */
  dishIndex: number | null;
};

export type WeekPlanDraft = {
  dishes: PlannedDishDraft[];
  slots: SlotDraft[];
  emptySlotCount: number;
};

/** Функция, которая возвращает число от 0 (включительно) до 1, как Math.random. */
export type RandomFn = () => number;
