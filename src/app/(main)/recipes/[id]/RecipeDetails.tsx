"use client";

import { ChefHat } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { IngredientChecklist, type RecipeIngredient } from "@/components/IngredientChecklist";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Segmented } from "@/components/ui/Segmented";
import { getServingOptions } from "@/lib/recipes/scaleServings";

type RecipeDetailsProps = {
  recipeId: number;
  /** Порции в оригинале: для них записаны количества и шаги. */
  servings: number;
  steps: string[];
  ingredients: RecipeIngredient[];
};

export function RecipeDetails({ recipeId, servings, steps, ingredients }: RecipeDetailsProps) {
  const [selectedServings, setSelectedServings] = useState(servings);

  return (
    <>
      <Link
        href={`/recipes/${recipeId}/cook?servings=${selectedServings}`}
        className={buttonClasses({ fullWidth: true })}
      >
        <ChefHat aria-hidden />
        Начать готовить
      </Link>

      <Card className="flex flex-col gap-3">
        <h2 className="text-h3">Ингредиенты</h2>
        <div className="flex items-center justify-between gap-4">
          <span className="text-small text-muted">Порций</span>
          <div className="w-48">
            <Segmented
              label="Сколько порций"
              options={getServingOptions(servings).map((value) => ({
                value,
                label: String(value),
              }))}
              value={selectedServings}
              onValueChange={setSelectedServings}
            />
          </div>
        </div>
        <IngredientChecklist
          ingredients={ingredients}
          fromServings={servings}
          toServings={selectedServings}
        />
      </Card>

      <section className="flex flex-col gap-3">
        <h2 className="text-h3">Приготовление</h2>
        {selectedServings !== servings && (
          <p className="text-small text-muted">
            Время и количества в тексте шагов указаны на порций: {servings}.
          </p>
        )}
        <ol className="flex flex-col gap-3">
          {steps.map((step, index) => (
            <li key={index}>
              <Card className="flex gap-4">
                <span
                  aria-hidden
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-body font-bold text-primary"
                >
                  {index + 1}
                </span>
                <p className="self-center text-body">{step}</p>
              </Card>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
