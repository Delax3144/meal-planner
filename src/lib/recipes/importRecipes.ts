// Проверка рецептов из JSON и сопоставление ингредиентов с базой.
// Здесь только чистые функции: файлы и базу читает scripts/import-recipes.ts.
import { z } from "zod";
import { normalizeName } from "./normalizeName";

const ingredientSchema = z.strictObject({
  name: z.string().trim().min(1, "пустое название"),
  unit: z.enum(["G", "ML", "PCS"], "единица должна быть G, ML или PCS"),
  quantity: z.number("количество должно быть числом").positive("количество должно быть больше 0"),
});

const recipeSchema = z.strictObject({
  slug: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "только строчные латинские буквы, цифры и дефис"),
  title: z.string().trim().min(1, "пустое название"),
  cookTimeMinutes: z.number().int().min(1).max(300),
  // Необязательные: если их нет, импорт определит сам, см. classifyRecipe.ts.
  category: z.enum(["SOUP", "MAIN"], "категория должна быть SOUP или MAIN").optional(),
  protein: z
    .enum(
      ["CHICKEN", "PORK", "BEEF", "FISH", "VEGETARIAN", "MIXED"],
      "protein должен быть CHICKEN, PORK, BEEF, FISH, VEGETARIAN или MIXED",
    )
    .optional(),
  servings: z.number().int().positive().multipleOf(2, "число порций должно быть чётным"),
  sourceUrl: z.url({ protocol: /^https?$/, error: "нужна ссылка http или https" }),
  ingredients: z.array(ingredientSchema).min(1, "нет ингредиентов"),
  steps: z
    .array(z.string().trim().min(1, "пустой шаг"))
    .min(3, "нужно от 3 до 10 шагов")
    .max(10, "нужно от 3 до 10 шагов"),
});

export type RecipeInput = z.infer<typeof recipeSchema>;
export type IngredientInput = RecipeInput["ingredients"][number];

/** Делит содержимое файла на правильные рецепты и список понятных ошибок. */
export function parseRecipes(data: unknown): {
  recipes: RecipeInput[];
  errors: string[];
} {
  if (!Array.isArray(data)) {
    return { recipes: [], errors: ["в файле должен быть массив рецептов: [ … ]"] };
  }

  const recipes: RecipeInput[] = [];
  const errors: string[] = [];

  data.forEach((item: unknown, index) => {
    const label = getLabel(item, index);
    const result = recipeSchema.safeParse(item);
    if (!result.success) {
      for (const issue of result.error.issues) {
        errors.push(`${label}: ${issue.path.join(".") || "рецепт"} — ${issue.message}`);
      }
      return;
    }

    const repeated = findRepeated(
      result.data.ingredients.map((ingredient) => normalizeName(ingredient.name)),
    );
    if (repeated) {
      errors.push(`${label}: ингредиент «${repeated}» указан дважды`);
      return;
    }
    recipes.push(result.data);
  });

  return { recipes, errors };
}

/** Что уже известно об ингредиенте из базы или из предыдущих рецептов. */
export type KnownIngredient = { name: string; unit: IngredientInput["unit"] };

/**
 * Сверяет состав рецепта с известными ингредиентами.
 * newIngredients — те, которых ещё нет; errors — единица не совпала.
 * known: нормализованное название → ингредиент.
 */
export function matchIngredients(
  recipe: RecipeInput,
  known: ReadonlyMap<string, KnownIngredient>,
): { newIngredients: KnownIngredient[]; errors: string[] } {
  const newIngredients: KnownIngredient[] = [];
  const errors: string[] = [];

  for (const { name, unit } of recipe.ingredients) {
    const existing = known.get(normalizeName(name));
    if (!existing) {
      newIngredients.push({ name, unit });
    } else if (existing.unit !== unit) {
      // Граммы нельзя складывать со штуками: список покупок был бы неверным.
      errors.push(
        `${recipe.slug}: «${name}» в ${unit}, а в базе этот ингредиент в ${existing.unit}`,
      );
    }
  }
  return { newIngredients, errors };
}

function getLabel(item: unknown, index: number): string {
  const slug =
    typeof item === "object" && item !== null && "slug" in item ? item.slug : null;
  return typeof slug === "string" && slug !== "" ? slug : `рецепт №${index + 1}`;
}

function findRepeated(values: string[]): string | undefined {
  return values.find((value, index) => values.indexOf(value) !== index);
}
