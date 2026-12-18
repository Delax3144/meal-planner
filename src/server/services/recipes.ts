import type { Prisma } from "@/generated/prisma/client";
import { addDays, dateToIso, isoToDate } from "@/lib/dates";
import { matchesPreferences } from "@/lib/planner/rules";
import type { Preferences, RecipeForPlanning } from "@/lib/planner/types";
import { prisma } from "@/lib/prisma";
import { UserError } from "@/server/errors";

/** Все рецепты для списка, без состава и шагов. */
export function getRecipes() {
  return prisma.recipe.findMany({
    select: {
      id: true,
      title: true,
      cookTimeMinutes: true,
      servings: true,
      imageUrl: true,
      category: true,
      protein: true,
      isFavorite: true,
    },
    orderBy: { title: "asc" },
  });
}

/** Рецепт с составом для страницы рецепта или null, если его нет. */
export function getRecipe(id: number) {
  return prisma.recipe.findUnique({
    where: { id },
    include: {
      ingredients: {
        include: { ingredient: true },
        orderBy: { ingredient: { name: "asc" } },
      },
    },
  });
}

/** Добавляет рецепт в избранное или убирает из него. */
export async function setFavorite(id: number, isFavorite: boolean): Promise<void> {
  // updateMany не падает, если рецепта нет, а сообщает, сколько строк изменил.
  const { count } = await prisma.recipe.updateMany({
    where: { id },
    data: { isFavorite },
  });
  if (count === 0) throw new UserError("Рецепт не найден");
}

/** Сколько рецептов подходит под настройки и сколько их всего. */
export async function countMatchingRecipes(
  preferences: Preferences,
): Promise<{ matching: number; total: number }> {
  const recipes = await loadRecipesForPlanning(prisma);
  return {
    matching: recipes.filter((recipe) => matchesPreferences(recipe, preferences)).length,
    total: recipes.length,
  };
}

// Функции ниже получают tx — клиент транзакции. Запросы через tx
// выполняются внутри той транзакции, которую открыл вызывающий код.

/** Все рецепты в том виде, который понимает планировщик. */
export async function loadRecipesForPlanning(
  tx: Prisma.TransactionClient,
): Promise<RecipeForPlanning[]> {
  const recipes = await tx.recipe.findMany({
    include: { ingredients: { include: { ingredient: true } } },
  });

  return recipes.map((recipe) => ({
    id: recipe.id,
    cookTimeMinutes: recipe.cookTimeMinutes,
    servings: recipe.servings,
    category: recipe.category,
    protein: recipe.protein,
    isFavorite: recipe.isFavorite,
    hasExcludedIngredient: recipe.ingredients.some(
      ({ ingredient }) => ingredient.isExcluded,
    ),
  }));
}

/** id рецептов из выбранного плана недели, которая была перед weekStart. */
export async function loadLastWeekRecipeIds(
  tx: Prisma.TransactionClient,
  weekStart: Date,
): Promise<number[]> {
  const lastWeekStart = isoToDate(addDays(dateToIso(weekStart), -7));
  const dishes = await tx.plannedDish.findMany({
    where: { weekPlan: { weekStart: lastWeekStart, status: "CHOSEN" } },
    select: { recipeId: true },
  });
  return dishes.map((dish) => dish.recipeId);
}
