import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AppFrame } from "@/components/AppFrame";
import { Skeleton } from "@/components/ui/Skeleton";
import { getServingOptions } from "@/lib/recipes/scaleServings";
import { idSchema } from "@/server/actions/schemas";
import { getRecipe } from "@/server/services/recipes";
import { CookingSteps } from "./CookingSteps";

export const metadata: Metadata = { title: "Готовим" };

type CookPageProps = PageProps<"/recipes/[id]/cook">;

// Страница лежит в группе (cook), а не (main), поэтому нижнего меню здесь нет:
// во время готовки ничего не отвлекает.
export default function CookPage(props: CookPageProps) {
  return (
    <AppFrame>
      <Suspense fallback={<CookSkeleton />}>
        <CookContent {...props} />
      </Suspense>
    </AppFrame>
  );
}

async function CookContent({ params, searchParams }: CookPageProps) {
  const id = idSchema.safeParse(Number((await params).id));
  const recipe = id.success ? await getRecipe(id.data) : null;
  if (!recipe) notFound();

  // Порции приходят из адреса, поэтому принимаем только те, что есть на странице рецепта.
  const requested = Number((await searchParams).servings);
  const servings = getServingOptions(recipe.servings).includes(requested)
    ? requested
    : recipe.servings;

  return (
    <CookingSteps
      recipe={{
        id: recipe.id,
        title: recipe.title,
        imageUrl: recipe.imageUrl,
        isFavorite: recipe.isFavorite,
        servings: recipe.servings,
        steps: recipe.steps,
        ingredients: recipe.ingredients.map(({ quantity, ingredient }) => ({
          id: ingredient.id,
          name: ingredient.name,
          unit: ingredient.unit,
          quantity,
        })),
      }}
      servings={servings}
    />
  );
}

function CookSkeleton() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-4">
      <Skeleton className="h-11" />
      <Skeleton className="flex-1" />
      <Skeleton className="h-14" />
    </div>
  );
}
