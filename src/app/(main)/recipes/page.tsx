import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { getRecipes } from "@/server/services/recipes";
import { RecipeCatalog } from "./RecipeCatalog";

export const metadata: Metadata = { title: "Рецепты" };

// Сама страница к базе не обращается, поэтому Next.js готовит её заранее, при сборке.
// Список рецептов приходит позже, а до этого на его месте виден fallback.
export default function RecipesPage() {
  return (
    <>
      <PageHeader title="Рецепты" />
      <Suspense fallback={<CatalogSkeleton />}>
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
  return <RecipeCatalog recipes={recipes} />;
}

/** Повторяет форму каталога, чтобы при загрузке ничего не прыгало. */
function CatalogSkeleton() {
  return (
    <>
      <Skeleton className="h-12" />
      <div className="flex gap-2 overflow-hidden py-1">
        {["w-16", "w-32", "w-28", "w-20"].map((width) => (
          <Skeleton key={width} className={`h-11 shrink-0 rounded-full ${width}`} />
        ))}
      </div>
      <Skeleton className="h-5 w-24" />
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-64" />
        ))}
      </div>
    </>
  );
}
