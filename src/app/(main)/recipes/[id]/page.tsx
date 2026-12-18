import { ArrowLeft, Clock, ExternalLink, Users, UtensilsCrossed } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { DishImage } from "@/components/DishImage";
import { FavoriteButton } from "@/components/FavoriteButton";
import { iconButtonClasses } from "@/components/ui/IconButton";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { PROTEIN_LABELS } from "@/lib/recipes/types";
import { idSchema } from "@/server/actions/schemas";
import { getRecipe } from "@/server/services/recipes";
import { RecipeDetails } from "./RecipeDetails";

export const metadata: Metadata = { title: "Рецепт" };

type Params = PageProps<"/recipes/[id]">["params"];

export default function RecipePage({ params }: PageProps<"/recipes/[id]">) {
  return (
    <Suspense fallback={<RecipeSkeleton />}>
      <RecipeContent params={params} />
    </Suspense>
  );
}

async function RecipeContent({ params }: { params: Params }) {
  // В адресе может быть что угодно, например /recipes/abc.
  const id = idSchema.safeParse(Number((await params).id));
  const recipe = id.success ? await getRecipe(id.data) : null;
  if (!recipe) notFound();

  return (
    <>
      <Hero
        action={
          <FavoriteButton
            recipeId={recipe.id}
            title={recipe.title}
            isFavorite={recipe.isFavorite}
          />
        }
      >
        <DishImage imageUrl={recipe.imageUrl} size="large" />
      </Hero>
      <PageHeader
        title={recipe.title}
        backHref="/recipes"
        meta={[
          { icon: <Clock aria-hidden />, text: `${recipe.cookTimeMinutes} мин` },
          { icon: <Users aria-hidden />, text: `Порций: ${recipe.servings}` },
          {
            icon: <UtensilsCrossed aria-hidden />,
            text:
              recipe.category === "SOUP"
                ? `Суп, ${PROTEIN_LABELS[recipe.protein].toLowerCase()}`
                : PROTEIN_LABELS[recipe.protein],
          },
        ]}
      />
      <RecipeDetails
        recipeId={recipe.id}
        servings={recipe.servings}
        steps={recipe.steps}
        ingredients={recipe.ingredients.map(({ quantity, ingredient }) => ({
          id: ingredient.id,
          name: ingredient.name,
          unit: ingredient.unit,
          quantity,
        }))}
      />
      <a
        href={recipe.sourceUrl}
        target="_blank"
        rel="noreferrer"
        className="flex min-h-11 items-center gap-2 self-start text-small font-semibold text-primary"
      >
        Источник рецепта
        <ExternalLink aria-hidden className="size-4" />
      </a>
    </>
  );
}

/** Фото от края до края, поверх него «Назад» и кнопка справа. */
function Hero({ action, children }: { action?: ReactNode; children: ReactNode }) {
  return (
    // Отрицательные отступы убирают поля страницы: фото касается краёв экрана.
    <div className="relative -mx-4 -mt-[max(1rem,env(safe-area-inset-top))]">
      {children}
      <div className="absolute inset-x-4 top-[max(1rem,env(safe-area-inset-top))] flex justify-between">
        <Link href="/recipes" aria-label="Все рецепты" className={iconButtonClasses("surface")}>
          <ArrowLeft aria-hidden />
        </Link>
        {action}
      </div>
    </div>
  );
}

function RecipeSkeleton() {
  return (
    <>
      <Hero>
        <Skeleton className="aspect-[4/3] rounded-none" />
      </Hero>
      <Skeleton className="h-20" />
      <Skeleton className="h-12" />
      <Skeleton className="h-80" />
    </>
  );
}
