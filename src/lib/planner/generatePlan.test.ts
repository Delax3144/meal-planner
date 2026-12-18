import { describe, expect, it } from "vitest";
import { generatePlan, generateVariants } from "./generatePlan";
import { createSeededRandom } from "./seededRandom";
import type { PlanInput, Preferences, RecipeForPlanning, WeekPlanDraft } from "./types";

// Случайный план проверяем на многих seed: один удачный мог бы скрыть ошибку.
const SEEDS = Array.from({ length: 200 }, (_, i) => i);

const NO_LIMITS: Preferences = { maxCookTimeMinutes: null, excludedProteins: [] };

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
  changes: Partial<PlanInput> = {},
): PlanInput {
  return {
    recipes,
    peopleCount: 2,
    lastWeekRecipeIds: [],
    preferences: NO_LIMITS,
    ...changes,
  };
}

function recipeIds(plan: WeekPlanDraft): number[] {
  return plan.dishes.map((dish) => dish.recipeId);
}

// Похоже на seed базы: разные порции, есть 3 порции и два долгих рецепта.
const variedRecipes = [
  recipe(1, { servings: 4, cookTimeMinutes: 40 }),
  recipe(2, { servings: 2, cookTimeMinutes: 15 }),
  recipe(3, { servings: 8, cookTimeMinutes: 90 }),
  recipe(4, { servings: 6, cookTimeMinutes: 40 }),
  recipe(5, { servings: 6, cookTimeMinutes: 100 }),
  recipe(6, { servings: 6, cookTimeMinutes: 40 }),
  recipe(7, { servings: 4, cookTimeMinutes: 35 }),
  recipe(8, { servings: 3, cookTimeMinutes: 30 }),
  recipe(9, { servings: 4, cookTimeMinutes: 40 }),
  recipe(10, { servings: 2, cookTimeMinutes: 35 }),
  recipe(11, { servings: 2, cookTimeMinutes: 20 }),
  recipe(12, { servings: 2, cookTimeMinutes: 25 }),
];

describe("generatePlan", () => {
  it("заполняет все 14 приёмов по порядку, когда рецептов хватает", () => {
    for (const seed of SEEDS) {
      const plan = generatePlan(input(variedRecipes), createSeededRandom(seed));

      expect(plan.slots).toHaveLength(14);
      expect(plan.slots.every((slot) => slot.dishIndex !== null)).toBe(true);
      expect(plan.emptySlotCount).toBe(0);
    }

    const { slots } = generatePlan(input(variedRecipes), createSeededRandom(1));
    expect(slots[0]).toMatchObject({ dayIndex: 0, mealType: "LUNCH" });
    expect(slots[1]).toMatchObject({ dayIndex: 0, mealType: "DINNER" });
    expect(slots[13]).toMatchObject({ dayIndex: 6, mealType: "DINNER" });
  });

  it("округляет порции вверх до числа, кратного количеству людей", () => {
    const threeServings = input([recipe(1, { servings: 3 })]);
    const [forTwo] = generatePlan(threeServings).dishes;
    expect(forTwo).toMatchObject({ servings: 4, slotIndexes: [0, 1] });

    const fourServings = input([recipe(1, { servings: 4 })], { peopleCount: 3 });
    const [forThree] = generatePlan(fourServings).dishes;
    expect(forThree).toMatchObject({ servings: 6, slotIndexes: [0, 1] });
  });

  it("не меняет порции, которые уже делятся на количество людей", () => {
    const [dish] = generatePlan(input([recipe(1, { servings: 8 })])).dishes;
    expect(dish).toMatchObject({ servings: 8, slotIndexes: [0, 1, 2, 3] });
  });

  it("ставит одно блюдо в приёмы подряд", () => {
    for (const seed of SEEDS) {
      const plan = generatePlan(input(variedRecipes), createSeededRandom(seed));

      plan.dishes.forEach((dish, dishIndex) => {
        const first = dish.slotIndexes[0];
        expect(dish.slotIndexes).toEqual(dish.slotIndexes.map((_, i) => first + i));
        expect(dish.slotIndexes).toHaveLength(dish.servings / 2);
        // Блюдо и приёмы ссылаются друг на друга одинаково.
        for (const slotIndex of dish.slotIndexes) {
          expect(plan.slots[slotIndex].dishIndex).toBe(dishIndex);
        }
      });
    }
  });

  it("берёт не больше одного долгого рецепта в неделю", () => {
    for (const seed of SEEDS) {
      const plan = generatePlan(input(variedRecipes), createSeededRandom(seed));
      const long = recipeIds(plan).filter((id) => id === 3 || id === 5);
      expect(long.length).toBeLessThanOrEqual(1);
    }
  });

  it("считает рецепт на 60 минут долгим, а на 59 — нет", () => {
    const minutes = (cookTimeMinutes: number) =>
      input([recipe(1, { cookTimeMinutes }), recipe(2, { cookTimeMinutes })]);

    expect(generatePlan(minutes(60)).dishes).toHaveLength(1);
    expect(generatePlan(minutes(59)).dishes).toHaveLength(2);
  });

  it("не берёт рецепты прошлой недели", () => {
    const lastWeekRecipeIds = [1, 4];
    for (const seed of SEEDS) {
      const plan = generatePlan(
        input(variedRecipes, { lastWeekRecipeIds }),
        createSeededRandom(seed),
      );
      expect(recipeIds(plan)).not.toContain(1);
      expect(recipeIds(plan)).not.toContain(4);
    }
  });

  it("не берёт рецепты с исключёнными ингредиентами", () => {
    const plan = generatePlan(
      input([recipe(1, { hasExcludedIngredient: true }), recipe(2)]),
    );
    expect(recipeIds(plan)).toEqual([2]);
  });

  it("не берёт рецепты дольше лимита, ровно лимит подходит", () => {
    const recipes = [
      recipe(1, { cookTimeMinutes: 30 }),
      recipe(2, { cookTimeMinutes: 31 }),
    ];
    const preferences = { ...NO_LIMITS, maxCookTimeMinutes: 30 };
    expect(recipeIds(generatePlan(input(recipes, { preferences })))).toEqual([1]);
  });

  it("не берёт исключённые виды мяса, а с ними и смешанные блюда", () => {
    const recipes = [
      recipe(1, { protein: "PORK" }),
      recipe(2, { protein: "MIXED" }),
      recipe(3, { protein: "CHICKEN" }),
    ];
    const preferences: Preferences = { ...NO_LIMITS, excludedProteins: ["PORK"] };
    expect(recipeIds(generatePlan(input(recipes, { preferences })))).toEqual([3]);
    expect(generatePlan(input(recipes)).dishes).toHaveLength(3);
  });

  it("любимый рецепт становится первым вдвое чаще остальных", () => {
    // Веса 2 + 1 + 1 + 1: ждём 2/5 = 40% вместо обычных 25%.
    const recipes = [recipe(1, { isFavorite: true }), recipe(2), recipe(3), recipe(4)];
    const runs = 2000;
    let favoriteFirst = 0;
    for (let seed = 0; seed < runs; seed++) {
      const plan = generatePlan(input(recipes), createSeededRandom(seed));
      if (plan.dishes[0].recipeId === 1) favoriteFirst++;
    }
    expect(favoriteFirst / runs).toBeGreaterThan(0.36);
    expect(favoriteFirst / runs).toBeLessThan(0.44);
  });

  it("ставит хотя бы один суп, если он доступен", () => {
    const recipes = [...variedRecipes, recipe(13, { category: "SOUP" })];
    for (const seed of SEEDS) {
      const plan = generatePlan(input(recipes), createSeededRandom(seed));
      expect(recipeIds(plan)).toContain(13);
      expect(plan.emptySlotCount).toBe(0);
    }
  });

  it("обходится без супа, если единственный суп был на прошлой неделе", () => {
    const recipes = [...variedRecipes, recipe(13, { category: "SOUP" })];
    const plan = generatePlan(input(recipes, { lastWeekRecipeIds: [13] }));
    expect(recipeIds(plan)).not.toContain(13);
    expect(plan.emptySlotCount).toBe(0);
  });

  it("не повторяет рецепты в течение недели", () => {
    for (const seed of SEEDS) {
      const ids = recipeIds(
        generatePlan(input(variedRecipes), createSeededRandom(seed)),
      );
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("в конце недели сначала ищет блюдо, которое помещается целиком", () => {
    // 6 приёмов + 6 приёмов, остаётся 2: третье большое блюдо не влезает,
    // а рецепт 4 на 2 приёма подходит целиком.
    const recipes = [
      recipe(1, { servings: 12 }),
      recipe(2, { servings: 12 }),
      recipe(3, { servings: 12 }),
      recipe(4, { servings: 4 }),
    ];
    let checked = 0;
    for (const seed of SEEDS) {
      const plan = generatePlan(input(recipes), createSeededRandom(seed));
      // Если рецепт 4 выпал раньше, проверять нечего: к концу он уже занят.
      if (recipeIds(plan).slice(0, 2).includes(4)) continue;

      expect(recipeIds(plan)[2]).toBe(4);
      expect(plan.dishes.map((dish) => dish.servings)).toEqual([12, 12, 4]);
      checked++;
    }
    expect(checked).toBeGreaterThan(0);
  });

  it("уменьшает порции последнего блюда, если целиком ничего не помещается", () => {
    // Каждое блюдо на 5 приёмов: 5 + 5 + 4, третьему одного не хватает.
    const recipes = [1, 2, 3].map((id) => recipe(id, { servings: 10 }));
    const plan = generatePlan(input(recipes));

    expect(plan.dishes.map((dish) => dish.servings)).toEqual([10, 10, 8]);
    expect(plan.dishes[2].slotIndexes).toEqual([10, 11, 12, 13]);
    expect(plan.emptySlotCount).toBe(0);
  });

  it("оставляет приёмы пустыми и считает их, если рецептов мало", () => {
    const plan = generatePlan(input([recipe(1), recipe(2)]));

    expect(plan.emptySlotCount).toBe(10);
    expect(plan.slots.slice(4).every((slot) => slot.dishIndex === null)).toBe(true);
    expect(generatePlan(input([])).emptySlotCount).toBe(14);
  });

  it("даёт одинаковый план при одинаковом seed", () => {
    const first = generatePlan(input(variedRecipes), createSeededRandom(42));
    const second = generatePlan(input(variedRecipes), createSeededRandom(42));
    expect(second).toEqual(first);
  });

  it("не меняет входные данные", () => {
    const original = input(variedRecipes);
    const copy = structuredClone(original);
    generatePlan(original, createSeededRandom(1));
    expect(original).toEqual(copy);
  });

  it("отклоняет неверное количество людей", () => {
    expect(() => generatePlan(input([], { peopleCount: 0 }))).toThrow(RangeError);
    expect(() => generatePlan(input([], { peopleCount: 1.5 }))).toThrow(RangeError);
  });
});

describe("generateVariants", () => {
  it("возвращает 3 разных варианта", () => {
    for (const seed of SEEDS) {
      const variants = generateVariants(
        input(variedRecipes),
        3,
        createSeededRandom(seed),
      );
      const unique = new Set(variants.map((plan) => JSON.stringify(plan.dishes)));
      expect(variants).toHaveLength(3);
      expect(unique.size).toBe(3);
    }
  });

  it("возвращает меньше вариантов, если разных планов не существует", () => {
    expect(generateVariants(input([recipe(1)]))).toHaveLength(1);
  });
});
