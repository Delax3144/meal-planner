import { describe, expect, it } from "vitest";
import { matchIngredients, parseRecipes } from "./importRecipes";
import { normalizeName } from "./normalizeName";

const validRecipe = {
  slug: "chicken-rice",
  title: "Курица с рисом",
  cookTimeMinutes: 35,
  servings: 4,
  sourceUrl: "https://example.org/chicken-rice",
  ingredients: [
    { name: "Куриное филе", unit: "G", quantity: 600 },
    { name: "Морковь", unit: "PCS", quantity: 2 },
  ],
  steps: ["Нарежь", "Обжарь", "Туши"],
};

describe("normalizeName", () => {
  it("не различает регистр, лишние пробелы и ё/е", () => {
    expect(normalizeName("  Свёкла   варёная ")).toBe("свекла вареная");
  });
});

describe("parseRecipes", () => {
  it("принимает правильный рецепт", () => {
    const { recipes, errors } = parseRecipes([validRecipe]);
    expect(errors).toEqual([]);
    expect(recipes).toHaveLength(1);
  });

  it("принимает категорию и главный продукт, но не требует их", () => {
    const { recipes, errors } = parseRecipes([
      { ...validRecipe, category: "SOUP", protein: "FISH" },
    ]);
    expect(errors).toEqual([]);
    expect(recipes[0]).toMatchObject({ category: "SOUP", protein: "FISH" });
  });

  it("один плохой рецепт не мешает остальным", () => {
    const { recipes, errors } = parseRecipes([
      { ...validRecipe, slug: "bad", servings: 3 },
      validRecipe,
    ]);
    expect(recipes.map((recipe) => recipe.slug)).toEqual(["chicken-rice"]);
    expect(errors).toEqual(["bad: servings — число порций должно быть чётным"]);
  });

  it.each([
    ["нулевое количество", { ingredients: [{ name: "Рис", unit: "G", quantity: 0 }] }],
    ["неизвестная единица", { ingredients: [{ name: "Рис", unit: "KG", quantity: 1 }] }],
    ["плохая ссылка", { sourceUrl: "javascript:alert(1)" }],
    ["два шага", { steps: ["Раз", "Два"] }],
    ["одиннадцать шагов", { steps: Array(11).fill("Шаг") }],
    ["slug с пробелом", { slug: "chicken rice" }],
    ["неизвестная категория", { category: "DESSERT" }],
    ["неизвестный продукт", { protein: "TOFU" }],
    ["лишнее поле", { calories: 500 }],
  ])("отклоняет: %s", (_, change) => {
    const { recipes, errors } = parseRecipes([{ ...validRecipe, ...change }]);
    expect(recipes).toEqual([]);
    expect(errors.length).toBeGreaterThan(0);
  });

  it("отклоняет один ингредиент, записанный дважды", () => {
    const { errors } = parseRecipes([
      {
        ...validRecipe,
        ingredients: [
          { name: "Свёкла", unit: "PCS", quantity: 1 },
          { name: "свекла", unit: "PCS", quantity: 2 },
        ],
      },
    ]);
    expect(errors).toEqual(["chicken-rice: ингредиент «свекла» указан дважды"]);
  });

  it("объясняет, что файл должен быть массивом", () => {
    expect(parseRecipes(validRecipe).errors).toHaveLength(1);
  });
});

describe("matchIngredients", () => {
  const [recipe] = parseRecipes([validRecipe]).recipes;

  it("находит новые ингредиенты", () => {
    const known = new Map([["морковь", { name: "Морковь", unit: "PCS" as const }]]);
    expect(matchIngredients(recipe, known)).toEqual({
      newIngredients: [{ name: "Куриное филе", unit: "G" }],
      errors: [],
    });
  });

  it("сообщает, если единица не совпала с базой", () => {
    const known = new Map([
      ["морковь", { name: "Морковь", unit: "G" as const }],
      ["куриное филе", { name: "Куриное филе", unit: "G" as const }],
    ]);
    const { newIngredients, errors } = matchIngredients(recipe, known);
    expect(newIngredients).toEqual([]);
    expect(errors).toHaveLength(1);
  });
});
