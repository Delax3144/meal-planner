import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CookTime } from "@/components/CookTime";
import { DishImage } from "@/components/DishImage";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { getRecipes } from "@/server/services/recipes";

export const metadata: Metadata = { title: "Рецепты" };

// Сама страница к базе не обращается, поэтому Next.js готовит её заранее, при сборке.
// Список рецептов приходит позже, а до этого на его месте виден fallback.
export default function RecipesPage() {
  return (
    <>
      <PageHeader title="Рецепты" />
      <Suspense
        fallback={
          <>
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </>
        }
      >
        <RecipeList />
      </Suspense>
    </>
  );
}

// Серверный компонент: выполняется только на сервере, поэтому может
// обращаться к базе. Пароль от базы в браузер не попадает.
async function RecipeList() {
  const recipes = await getRecipes();
  if (recipes.length === 0) {
    return (
      <EmptyState title="Рецептов пока нет" text="Добавь их командой npm run import:recipes." />
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {recipes.map(({ id, title, cookTimeMinutes, servings, imageUrl }) => (
        <li key={id}>
          <Link href={`/recipes/${id}`} className="block rounded-lg">
            <Card interactive className="flex items-center gap-3">
              <DishImage imageUrl={imageUrl} />
              <div className="flex min-w-0 flex-col gap-1">
                <h2 className="text-body font-semibold">{title}</h2>
                <p className="flex items-center gap-3 text-small text-muted">
                  <CookTime minutes={cookTimeMinutes} />
                  Порций: {servings}
                </p>
              </div>
            </Card>
          </Link>
        </li>
      ))}
    </ul>
  );
}
