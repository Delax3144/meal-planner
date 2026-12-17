import type { Prisma } from "@/generated/prisma/client";
import { addDays, dateToIso, isoToDate } from "@/lib/dates";
import type { RecipeForPlanning } from "@/lib/planner/types";
import { prisma } from "@/lib/prisma";

/** Все рецепты для списка, без состава и шагов. */
export function getRecipes() {
  return prisma.recipe.findMany({
    select: {
      id: true,
      title: true,
      cookTimeMinutes: true,
      servings: true,
      imageUrl: true,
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
