import { normalizeName } from "./normalizeName";
import type { Category, Protein } from "./types";

// Части слов без ё: normalizeName заменяет её на е.
const PROTEIN_WORDS: [Protein, RegExp][] = [
  ["CHICKEN", /кури|индейк/],
  ["PORK", /свин|бекон|ветчин/],
  ["BEEF", /говя|телят/],
  ["FISH", /рыб|лосос|тун(ец|ц)|минта|треск|хек|креветк/],
];

/** Определяет категорию и главный продукт по названию и составу рецепта. */
export function classifyRecipe(recipe: {
  title: string;
  ingredients: { name: string }[];
}): { category: Category; protein: Protein } {
  const category = /(^| )(суп|борщ|щи|уха)/.test(normalizeName(recipe.title))
    ? "SOUP"
    : "MAIN";

  const names = recipe.ingredients.map(({ name }) => normalizeName(name));
  const isBroth = (name: string) => name.includes("бульон");

  // Бульон смотрим, только если самого мяса нет: говядина на курином бульоне —
  // это говядина. Но суп на курином бульоне «без мяса» назвать нельзя.
  const found = findProteins(names.filter((name) => !isBroth(name)));
  const proteins = found.length > 0 ? found : findProteins(names.filter(isBroth));

  if (proteins.length === 0) return { category, protein: "VEGETARIAN" };
  return { category, protein: proteins.length === 1 ? proteins[0] : "MIXED" };
}

function findProteins(names: string[]): Protein[] {
  return PROTEIN_WORDS.filter(([, words]) => names.some((name) => words.test(name))).map(
    ([protein]) => protein,
  );
}
