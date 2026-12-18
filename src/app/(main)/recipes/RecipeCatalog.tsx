"use client";

import { Clock, Heart } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CookTime } from "@/components/CookTime";
import { DishImage } from "@/components/DishImage";
import { FavoriteButton } from "@/components/FavoriteButton";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { pillClasses } from "@/components/ui/pill";
import { TextInput } from "@/components/ui/TextInput";
import { cn } from "@/lib/cn";
import {
  type DishKind,
  filterRecipes,
  NO_FILTERS,
  type RecipeFilters,
} from "@/lib/recipes/filterRecipes";
import { type Category, type Protein, PROTEIN_LABELS } from "@/lib/recipes/types";

type CatalogRecipe = {
  id: number;
  title: string;
  cookTimeMinutes: number;
  servings: number;
  imageUrl: string | null;
  category: Category;
  protein: Protein;
  isFavorite: boolean;
};

const KINDS: { kind: DishKind; label: string }[] = [
  { kind: "SOUP", label: "Супы" },
  { kind: "CHICKEN", label: PROTEIN_LABELS.CHICKEN },
  { kind: "PORK", label: PROTEIN_LABELS.PORK },
  { kind: "BEEF", label: PROTEIN_LABELS.BEEF },
  { kind: "FISH", label: PROTEIN_LABELS.FISH },
  { kind: "VEGETARIAN", label: PROTEIN_LABELS.VEGETARIAN },
];

export function RecipeCatalog({ recipes }: { recipes: CatalogRecipe[] }) {
  // Если открыть рецепт и вернуться, фильтры останутся: Next.js не удаляет
  // прошлую страницу, а прячет её.
  const [filters, setFilters] = useState(NO_FILTERS);
  const found = filterRecipes(recipes, filters);

  function change(changes: Partial<RecipeFilters>) {
    setFilters((current) => ({ ...current, ...changes }));
  }

  return (
    <>
      <TextInput
        label="Найти рецепт"
        placeholder="Найти рецепт"
        searchIcon
        type="search"
        value={filters.search}
        onChange={(event) => change({ search: event.target.value })}
      />
      <FilterBar filters={filters} onChange={change} />

      <p aria-live="polite" className="text-small text-muted">
        Найдено: {found.length}
      </p>

      {found.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3">
          {found.map((recipe, index) => (
            <RecipeCard key={recipe.id} recipe={recipe} isOnFirstScreen={index < 4} />
          ))}
        </ul>
      ) : (
        <NothingFound filters={filters} onReset={() => setFilters(NO_FILTERS)} />
      )}
    </>
  );
}

type FilterBarProps = {
  filters: RecipeFilters;
  onChange: (changes: Partial<RecipeFilters>) => void;
};

function FilterBar({ filters, onChange }: FilterBarProps) {
  const { kind, onlyQuick, onlyFavorites } = filters;
  const hasFilters = kind !== null || onlyQuick || onlyFavorites;

  return (
    // На телефоне ряд листается пальцем до края экрана, на компьютере переносится.
    <div
      role="group"
      aria-label="Фильтры"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:flex-wrap"
    >
      <button
        type="button"
        aria-pressed={!hasFilters}
        onClick={() => onChange({ kind: null, onlyQuick: false, onlyFavorites: false })}
        className={cn(pillClasses(!hasFilters), "px-4")}
      >
        Все
      </button>
      <button
        type="button"
        aria-pressed={onlyFavorites}
        onClick={() => onChange({ onlyFavorites: !onlyFavorites })}
        className={cn(pillClasses(onlyFavorites), "px-4")}
      >
        <Heart aria-hidden />
        Избранное
      </button>
      <button
        type="button"
        aria-pressed={onlyQuick}
        onClick={() => onChange({ onlyQuick: !onlyQuick })}
        className={cn(pillClasses(onlyQuick), "px-4")}
      >
        <Clock aria-hidden />
        До 30 мин
      </button>
      {KINDS.map((item) => {
        const isSelected = item.kind === kind;
        return (
          <button
            key={item.kind}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange({ kind: isSelected ? null : item.kind })}
            className={cn(pillClasses(isSelected), "px-4")}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

type RecipeCardProps = { recipe: CatalogRecipe; isOnFirstScreen: boolean };

function RecipeCard({ recipe, isOnFirstScreen }: RecipeCardProps) {
  const { id, title, cookTimeMinutes, servings, imageUrl, isFavorite } = recipe;
  return (
    <li className="relative animate-enter">
      <Link href={`/recipes/${id}`} className="block h-full rounded-lg">
        <Card interactive flush className="flex h-full flex-col">
          <DishImage imageUrl={imageUrl} size="card" eager={isOnFirstScreen} />
          <div className="flex flex-1 flex-col justify-between gap-2 p-3">
            <h2 className="text-small font-semibold">{title}</h2>
            <p className="flex flex-wrap items-center gap-x-3 text-small text-muted">
              <CookTime minutes={cookTimeMinutes} />
              Порций: {servings}
            </p>
          </div>
        </Card>
      </Link>
      {/* Кнопка лежит рядом со ссылкой, а не внутри: иначе нажатие открыло бы рецепт. */}
      <div className="absolute top-2 right-2">
        <FavoriteButton recipeId={id} title={title} isFavorite={isFavorite} />
      </div>
    </li>
  );
}

type NothingFoundProps = { filters: RecipeFilters; onReset: () => void };

function NothingFound({ filters, onReset }: NothingFoundProps) {
  const onlyFavoritesOn =
    filters.onlyFavorites && !filters.onlyQuick && !filters.kind && !filters.search;
  return (
    <EmptyState
      title={onlyFavoritesOn ? "Любимых блюд пока нет" : "Ничего не нашлось"}
      text={
        onlyFavoritesOn
          ? "Нажми на сердечко у рецепта. Любимые блюда чаще попадают в план."
          : "Попробуй другое слово или убери часть фильтров."
      }
    >
      <Button variant="secondary" onClick={onReset}>
        Показать все рецепты
      </Button>
    </EmptyState>
  );
}
