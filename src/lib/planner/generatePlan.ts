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

/** Рецепт от 60 минут считаем долгим, таких в неделе не больше одного. */
const LONG_RECIPE_MINUTES = 60;
const MAX_LONG_RECIPES = 1;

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

  // Каждый рецепт встречается в списке один раз, поэтому повторов не будет.
  for (const recipe of shuffle(getCandidates(input), random)) {
    const slotsLeft = slots.length - nextFreeSlot;
    if (slotsLeft === 0) break; // неделя заполнена

    const isLong = recipe.cookTimeMinutes >= LONG_RECIPE_MINUTES;
    if (isLong && longRecipeCount >= MAX_LONG_RECIPES) continue;

    // Если до конца недели приёмов меньше, чем нужно блюду, готовим меньше.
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
    if (isLong) longRecipeCount++;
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

/** Рецепты, которые вообще можно брать на эту неделю. */
function getCandidates(input: PlanInput): RecipeForPlanning[] {
  const lastWeek = new Set(input.lastWeekRecipeIds);
  return input.recipes.filter(
    (recipe) => !recipe.hasExcludedIngredient && !lastWeek.has(recipe.id),
  );
}

/** На сколько приёмов хватит блюда: 3 порции на двоих → 2 приёма (4 порции). */
function countMeals(recipe: RecipeForPlanning, peopleCount: number): number {
  return Math.max(1, Math.ceil(recipe.servings / peopleCount));
}

/** Перемешивает копию массива (алгоритм Фишера — Йетса). */
function shuffle<T>(items: T[], random: RandomFn): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Строка-отпечаток плана: у одинаковых планов она совпадает. */
function getPlanKey(plan: WeekPlanDraft): string {
  return plan.dishes
    .map((dish) => `${dish.recipeId}x${dish.servings}`)
    .join("|");
}
