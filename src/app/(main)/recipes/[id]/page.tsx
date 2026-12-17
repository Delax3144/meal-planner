import { ArrowLeft, Clock, ExternalLink, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DishImage } from "@/components/DishImage";
import { Card } from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Checkbox";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatQuantity } from "@/lib/format";
import { idSchema } from "@/server/actions/schemas";
import { getRecipe } from "@/server/services/recipes";

export const metadata: Metadata = { title: "Рецепт" };

type Params = PageProps<"/recipes/[id]">["params"];

export default function RecipePage({ params }: PageProps<"/recipes/[id]">) {
  return (
    <>
      <Link
        href="/recipes"
        className="flex min-h-11 items-center gap-2 self-start font-semibold text-primary"
      >
        <ArrowLeft aria-hidden className="size-5" />
        Все рецепты
      </Link>
      <Suspense
        fallback={
          <>
            <Skeleton className="h-60" />
            <Skeleton className="h-96" />
          </>
        }
      >
        <RecipeContent params={params} />
      </Suspense>
    </>
  );
}

async function RecipeContent({ params }: { params: Params }) {
  // В адресе может быть что угодно, например /recipes/abc.
  const id = idSchema.safeParse(Number((await params).id));
  const recipe = id.success ? await getRecipe(id.data) : null;
  if (!recipe) notFound();

  return (
    <>
      <DishImage imageUrl={recipe.imageUrl} size="large" />
      <PageHeader
        title={recipe.title}
        meta={[
          { icon: <Clock aria-hidden />, text: `${recipe.cookTimeMinutes} мин` },
          { icon: <Users aria-hidden />, text: `Порций: ${recipe.servings}` },
        ]}
      />

      <Card>
        <h2 className="text-h3">Ингредиенты</h2>
        {/* Галочки помогают при готовке и нигде не сохраняются. */}
        <ul className="divide-y divide-divider">
          {recipe.ingredients.map(({ ingredient, quantity }) => (
            <li key={ingredient.id}>
              <Checkbox>
                {ingredient.name}
                <span className="ml-auto shrink-0 font-semibold text-primary">
                  {formatQuantity(quantity, ingredient.unit)}
                </span>
              </Checkbox>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <h2 className="text-h3">Приготовление</h2>
        <ol className="mt-3 flex flex-col gap-4">
          {recipe.steps.map((step, index) => (
            <li key={index} className="flex gap-3">
              <span
                aria-hidden
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-small font-semibold text-primary"
              >
                {index + 1}
              </span>
              <p className="pt-1 text-body">{step}</p>
            </li>
          ))}
        </ol>
      </Card>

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
