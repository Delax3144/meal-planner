import { normalizeName } from "./normalizeName";
import type { Category, Protein } from "./types";

const QUICK_MINUTES = 30;

/** Одна группа фильтров «что за блюдо»: выбрать можно только один. */
export type DishKind = "SOUP" | Exclude<Protein, "MIXED">;

export type RecipeFilters = {
  search: string;
  kind: DishKind | null;
  onlyQuick: boolean;
  onlyFavorites: boolean;
};

export const NO_FILTERS: RecipeFilters = {
  search: "",
  kind: null,
  onlyQuick: false,
  onlyFavorites: false,
};

type FilterableRecipe = {
  title: string;
  cookTimeMinutes: number;
  category: Category;
  protein: Protein;
  isFavorite: boolean;
};

/** Оставляет рецепты, которые подходят под все выбранные фильтры сразу. */
export function filterRecipes<T extends FilterableRecipe>(
  recipes: T[],
  { search, kind, onlyQuick, onlyFavorites }: RecipeFilters,
): T[] {
  const words = normalizeName(search);
  return recipes.filter(
    (recipe) =>
      normalizeName(recipe.title).includes(words) &&
      (kind === null || matchesKind(recipe, kind)) &&
      (!onlyQuick || recipe.cookTimeMinutes <= QUICK_MINUTES) &&
      (!onlyFavorites || recipe.isFavorite),
  );
}

function matchesKind(recipe: FilterableRecipe, kind: DishKind): boolean {
  return kind === "SOUP" ? recipe.category === "SOUP" : recipe.protein === kind;
}
