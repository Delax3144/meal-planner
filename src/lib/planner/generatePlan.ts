import {
  countMeals,
  filterAvailable,
  isLongRecipe,
  MAX_LONG_RECIPES,
  shuffleRecipes,
} from "./rules";
import type {
  MealType,
  PlanInput,
  PlannedDishDraft,
  RandomFn,
  RecipeForPlanning,
  SlotDraft,
  WeekPlanDraft,
} from "./types";

const DAYS_IN_WEEK = 7;
const MEAL_TYPES: MealType[] = ["LUNCH", "DINNER"];

/** Сколько раз пробуем собрать план на каждый запрошенный вариант. */
const ATTEMPTS_PER_VARIANT = 10;

/** Собирает один план на неделю. Базу и входные данные не меняет. */
export function generatePlan(
  input: PlanInput,
  random: RandomFn = Math.random,
): WeekPlanDraft {
  const { peopleCount } = input;
  if (!Number.isInteger(peopleCount) || peopleCount < 1) {
    throw new RangeError("peopleCount должен быть целым числом от 1");
  }

  const slots = createEmptySlots();
  const dishes: PlannedDishDraft[] = [];
  let nextFreeSlot = 0;
  let longRecipeCount = 0;
  let hasSoup = false;

  // Кандидаты в случайном порядке. Взятый рецепт из списка убираем,
  // поэтому повторов за неделю не будет.
  let candidates = shuffleRecipes(
    filterAvailable(input.recipes, input.lastWeekRecipeIds, input.preferences),
    random,
  );

  while (nextFreeSlot < slots.length) {
    const slotsLeft = slots.length - nextFreeSlot;

    const canAddLong = longRecipeCount < MAX_LONG_RECIPES;
    const allowed = candidates.filter(
      (recipe) => canAddLong || !isLongRecipe(recipe),
    );
    let recipe = pickNext(allowed, peopleCount, slotsLeft);
    if (!recipe) break; // рецепты закончились, остальные приёмы пустые

    // Хотим хотя бы один суп в неделю. Если супа ещё не было, а после этого
    // блюда места под него не останется, ставим суп сейчас.
    const soup = pickNext(allowed.filter(isSoup), peopleCount, slotsLeft);
    if (!hasSoup && soup) {
      const slotsAfter = slotsLeft - countMeals(recipe, peopleCount);
      if (slotsAfter < countMeals(soup, peopleCount)) recipe = soup;
    }

    const meals = Math.min(countMeals(recipe, peopleCount), slotsLeft);
    const dishIndex = dishes.length;
    const slotIndexes: number[] = [];
    for (let i = 0; i < meals; i++) {
      slots[nextFreeSlot].dishIndex = dishIndex;
      slotIndexes.push(nextFreeSlot);
      nextFreeSlot++;
    }

    // Порции считаем от приёмов, поэтому они всегда делятся на peopleCount.
    dishes.push({
      recipeId: recipe.id,
      servings: meals * peopleCount,
      slotIndexes,
    });
    if (isLongRecipe(recipe)) longRecipeCount++;
    if (isSoup(recipe)) hasSoup = true;
    const takenId = recipe.id;
    candidates = candidates.filter((item) => item.id !== takenId);
  }

  return { dishes, slots, emptySlotCount: slots.length - nextFreeSlot };
}

/**
 * Собирает до count разных вариантов недели. Если рецептов мало,
 * вариантов может получиться меньше, но одинаковых не будет.
 */
export function generateVariants(
  input: PlanInput,
  count = 3,
  random: RandomFn = Math.random,
): WeekPlanDraft[] {
  const variants: WeekPlanDraft[] = [];
  const seenKeys = new Set<string>();
  // Ограничение нужно, чтобы цикл не стал бесконечным, когда разных планов нет.
  const maxAttempts = count * ATTEMPTS_PER_VARIANT;

  for (let i = 0; i < maxAttempts && variants.length < count; i++) {
    const plan = generatePlan(input, random);
    const key = getPlanKey(plan);
    if (seenKeys.has(key)) continue;

    seenKeys.add(key);
    variants.push(plan);
  }

  return variants;
}

/**
 * Первое блюдо, которое помещается целиком. Если такого нет,
 * берём просто первое: его приготовим меньше.
 */
function pickNext(
  recipes: RecipeForPlanning[],
  peopleCount: number,
  slotsLeft: number,
): RecipeForPlanning | undefined {
  return (
    recipes.find((recipe) => countMeals(recipe, peopleCount) <= slotsLeft) ?? recipes[0]
  );
}

function isSoup(recipe: RecipeForPlanning): boolean {
  return recipe.category === "SOUP";
}

/** 14 пустых приёмов по порядку: пн обед, пн ужин, вт обед, ..., вс ужин. */
function createEmptySlots(): SlotDraft[] {
  const slots: SlotDraft[] = [];
  for (let dayIndex = 0; dayIndex < DAYS_IN_WEEK; dayIndex++) {
    for (const mealType of MEAL_TYPES) {
      slots.push({ dayIndex, mealType, dishIndex: null });
    }
  }
  return slots;
}

/** Строка-отпечаток плана: у одинаковых планов она совпадает. */
function getPlanKey(plan: WeekPlanDraft): string {
  return plan.dishes
    .map((dish) => `${dish.recipeId}x${dish.servings}`)
    .join("|");
}
