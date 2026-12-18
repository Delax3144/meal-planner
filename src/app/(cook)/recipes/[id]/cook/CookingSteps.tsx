"use client";

import { ArrowLeft, ArrowRight, Check, Sun, X } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useState } from "react";
import { DishImage } from "@/components/DishImage";
import { FavoriteButton } from "@/components/FavoriteButton";
import { IngredientChecklist, type RecipeIngredient } from "@/components/IngredientChecklist";
import { Button, buttonClasses } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useWakeLock } from "./useWakeLock";

type CookingStepsProps = {
  recipe: {
    id: number;
    title: string;
    imageUrl: string | null;
    isFavorite: boolean;
    servings: number;
    steps: string[];
    ingredients: RecipeIngredient[];
  };
  /** На сколько порций готовим сейчас. */
  servings: number;
};

/** Экран 0 — продукты, дальше по шагу на экран, в конце — «Готово». */
export function CookingSteps({ recipe, servings }: CookingStepsProps) {
  const [screen, setScreen] = useState(0);
  const isScreenAwake = useWakeLock();
  const { steps } = recipe;
  const isFinished = screen > steps.length;
  const recipeHref = `/recipes/${recipe.id}` as const;

  return (
    // h-dvh: ровно высота экрана, поэтому кнопки всегда внизу, под пальцем.
    <div className="flex h-dvh flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <header className="flex flex-col gap-2 px-4 pt-2">
        <div className="flex items-center gap-2">
          <Link
            href={recipeHref}
            aria-label="Закрыть и вернуться к рецепту"
            className="-ml-3 flex size-11 shrink-0 items-center justify-center rounded-full text-primary hover:bg-primary-tint active:bg-primary-tint-pressed"
          >
            <X aria-hidden className="size-6" />
          </Link>
          <p className="min-w-0 flex-1 truncate text-small font-semibold">{recipe.title}</p>
          {isScreenAwake && (
            <span className="flex shrink-0 items-center gap-1 text-caption text-muted">
              <Sun aria-hidden className="size-4" />
              Экран не погаснет
            </span>
          )}
        </div>
        <ProgressBar
          label="Пройдено шагов"
          value={Math.min(screen, steps.length)}
          max={steps.length}
        />
      </header>

      {/* key меняется вместе с экраном: прокрутка начинается сверху, появление проигрывается снова. */}
      <main
        key={screen}
        aria-live="polite"
        className="flex min-h-0 flex-1 animate-enter flex-col overflow-y-auto px-4 py-6"
      >
        {screen === 0 && (
          <>
            <ScreenLabel>Подготовка</ScreenLabel>
            <h1 className="mt-1 text-h2">Достань продукты</h1>
            <p className="mt-1 mb-3 text-small text-muted">Порций: {servings}</p>
            <IngredientChecklist
              ingredients={recipe.ingredients}
              fromServings={recipe.servings}
              toServings={servings}
            />
          </>
        )}

        {screen > 0 && !isFinished && (
          // my-auto: короткий шаг стоит по центру, а длинный спокойно прокручивается.
          <div className="my-auto">
            <ScreenLabel>
              Шаг {screen} из {steps.length}
            </ScreenLabel>
            <p className="mt-3 text-h2 font-medium text-pretty">{steps[screen - 1]}</p>
            {servings !== recipe.servings && (
              <p className="mt-4 text-small text-muted">
                Время и количества в тексте указаны на порций: {recipe.servings}.
              </p>
            )}
          </div>
        )}

        {isFinished && (
          <div className="my-auto flex flex-col items-center gap-4 text-center">
            <div className="relative w-full overflow-hidden rounded-xl">
              <DishImage imageUrl={recipe.imageUrl} size="large" />
            </div>
            <h1 className="text-h1">Приятного аппетита!</h1>
            <div className="flex items-center gap-3 text-body text-muted">
              Понравилось? Добавь в избранное
              <FavoriteButton
                recipeId={recipe.id}
                title={recipe.title}
                isFavorite={recipe.isFavorite}
              />
            </div>
          </div>
        )}
      </main>

      <footer className="flex gap-3 border-t border-border bg-surface p-4">
        {screen > 0 && (
          <Button
            variant="secondary"
            icon={<ArrowLeft aria-hidden />}
            onClick={() => setScreen(screen - 1)}
          >
            Назад
          </Button>
        )}
        {isFinished ? (
          // Экран сбрасываем, чтобы в следующий раз готовка началась сначала.
          <Link
            href={recipeHref}
            onNavigate={() => setScreen(0)}
            className={buttonClasses({ className: "flex-1" })}
          >
            К рецепту
          </Link>
        ) : (
          <Button className="flex-1" onClick={() => setScreen(screen + 1)}>
            {screen === steps.length ? (
              <>
                Готово
                <Check aria-hidden />
              </>
            ) : (
              <>
                {screen === 0 ? "Всё готово, начинаем" : "Дальше"}
                <ArrowRight aria-hidden />
              </>
            )}
          </Button>
        )}
      </footer>
    </div>
  );
}

function ScreenLabel({ children }: { children: ReactNode }) {
  return <p className="text-small font-semibold text-secondary">{children}</p>;
}
