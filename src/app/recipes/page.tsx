import type { Metadata } from "next";
import { Suspense } from "react";
import type { Unit } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Рецепты" };

// В базе единицы хранятся кодами, а человеку показываем подписи.
// Record<Unit, string> заставит добавить подпись, если в схеме появится новая единица.
const UNIT_LABELS: Record<Unit, string> = {
  G: "г",
  ML: "мл",
  PCS: "шт.",
};

// Сама страница к базе не обращается, поэтому Next.js готовит её заранее, при сборке.
// Список рецептов приходит позже, а до этого на его месте виден fallback.
export default function RecipesPage() {
  return (
    <main className="mx-auto w-full max-w-2xl p-4">
      <h1 className="mb-4 text-2xl font-bold">Рецепты</h1>
      <Suspense fallback={<p>Загружаем рецепты…</p>}>
        <RecipeList />
      </Suspense>
    </main>
  );
}

// Серверный компонент: выполняется только на сервере, поэтому может
// читать базу напрямую. Пароль от базы в браузер не попадает.
async function RecipeList() {
  const recipes = await prisma.recipe.findMany({
    orderBy: { title: "asc" },
    // include подтягивает связи: строки состава и сам ингредиент каждой строки.
    include: {
      ingredients: {
        include: { ingredient: true },
        orderBy: { ingredient: { name: "asc" } },
      },
    },
  });

  if (recipes.length === 0) {
    return <p>Рецептов пока нет.</p>;
  }

  return (
    <ul className="space-y-4">
      {recipes.map((recipe) => (
        <li key={recipe.id} className="rounded-lg border border-zinc-300 p-4">
          <h2 className="text-lg font-semibold">{recipe.title}</h2>
          <p className="text-sm text-zinc-500">
            {recipe.cookTimeMinutes} мин · порций: {recipe.servings}
          </p>
          <ul className="mt-3 list-disc pl-5">
            {recipe.ingredients.map(({ ingredient, quantity }) => (
              <li key={ingredient.id}>
                {quantity} {UNIT_LABELS[ingredient.unit]} {ingredient.name}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
