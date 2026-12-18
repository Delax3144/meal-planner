// Загружает рецепты из data/recipes/*.json в базу.
// npm run check:recipes  — только проверить файлы и ссылки, базу не менять
// npm run import:recipes — проверить и сохранить
import "dotenv/config";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { classifyRecipe } from "../src/lib/recipes/classifyRecipe";
import {
  type KnownIngredient,
  matchIngredients,
  parseRecipes,
  type RecipeInput,
} from "../src/lib/recipes/importRecipes";
import { normalizeName } from "../src/lib/recipes/normalizeName";
import type { Category, Protein } from "../src/lib/recipes/types";
import { prisma } from "../src/lib/prisma";

const RECIPES_DIR = path.join("data", "recipes");
const IMAGES_DIR = path.join("public", "recipes");
const IMAGE_EXTENSIONS = ["webp", "png", "jpg"];
const LINK_TIMEOUT_MS = 10_000;

const checkOnly = process.argv.includes("--check");

type ClassifiedRecipe = RecipeInput & { category: Category; protein: Protein };

type Collected = { recipes: RecipeInput[]; errors: string[] };

async function readRecipeFiles(): Promise<Collected> {
  const recipes: RecipeInput[] = [];
  const errors: string[] = [];
  const slugs = new Set<string>();

  // Файлы с "_" в начале — примеры, их пропускаем.
  const fileNames = (await readdir(RECIPES_DIR))
    .filter((name) => name.endsWith(".json") && !name.startsWith("_"))
    .sort();

  for (const fileName of fileNames) {
    let data: unknown;
    try {
      const text = await readFile(path.join(RECIPES_DIR, fileName), "utf8");
      // Блокнот Windows может добавить в начало невидимый символ BOM.
      data = JSON.parse(text.replace(/^\uFEFF/, ""));
    } catch (error) {
      errors.push(`${fileName}: это не JSON (${(error as Error).message})`);
      continue;
    }

    const parsed = parseRecipes(data);
    errors.push(...parsed.errors.map((message) => `${fileName}: ${message}`));
    for (const recipe of parsed.recipes) {
      if (slugs.has(recipe.slug)) {
        errors.push(`${fileName}: slug «${recipe.slug}» уже есть у другого рецепта`);
        continue;
      }
      slugs.add(recipe.slug);
      recipes.push(recipe);
    }
  }
  return { recipes, errors };
}

/** Оставляет рецепты, у которых единицы совпали с базой, и собирает новые ингредиенты. */
function matchAll(recipes: RecipeInput[], known: Map<string, KnownIngredient>) {
  const ready: RecipeInput[] = [];
  const newIngredients: KnownIngredient[] = [];
  const errors: string[] = [];

  for (const recipe of recipes) {
    const match = matchIngredients(recipe, known);
    if (match.errors.length > 0) {
      errors.push(...match.errors);
      continue;
    }
    ready.push(recipe);
    newIngredients.push(...match.newIngredients);
    // Следующие рецепты уже должны знать об этих ингредиентах.
    for (const ingredient of match.newIngredients) {
      known.set(normalizeName(ingredient.name), ingredient);
    }
  }
  return { ready, newIngredients, errors };
}

/** Категория из файла важнее, а если её нет — определяем по названию и составу. */
function classify(recipe: RecipeInput): ClassifiedRecipe {
  const guess = classifyRecipe(recipe);
  return {
    ...recipe,
    category: recipe.category ?? guess.category,
    protein: recipe.protein ?? guess.protein,
  };
}

function findImageUrl(slug: string): string | null {
  const extension = IMAGE_EXTENSIONS.find((ext) =>
    existsSync(path.join(IMAGES_DIR, `${slug}.${ext}`)),
  );
  return extension ? `/recipes/${slug}.${extension}` : null;
}

/** ИИ может придумать ссылку, поэтому проверяем, что страница открывается. */
async function findBrokenLinks(recipes: RecipeInput[]): Promise<string[]> {
  const results = await Promise.all(
    recipes.map(async ({ slug, sourceUrl }) => {
      try {
        const response = await fetch(sourceUrl, {
          signal: AbortSignal.timeout(LINK_TIMEOUT_MS),
        });
        await response.body?.cancel(); // сама страница не нужна
        return response.ok ? null : `${slug}: ответ ${response.status} — ${sourceUrl}`;
      } catch {
        return `${slug}: сайт не ответил — ${sourceUrl}`;
      }
    }),
  );
  return results.filter((message) => message !== null);
}

async function save(recipes: ClassifiedRecipe[], newIngredients: KnownIngredient[]) {
  await prisma.ingredient.createMany({ data: newIngredients, skipDuplicates: true });
  const ingredientIds = new Map(
    (await prisma.ingredient.findMany()).map(({ id, name }) => [normalizeName(name), id]),
  );
  const existing = await prisma.recipe.findMany({ select: { slug: true } });
  const existingSlugs = new Set(existing.map((recipe) => recipe.slug));

  for (const { ingredients, ...fields } of recipes) {
    const data = { ...fields, imageUrl: findImageUrl(fields.slug) };
    const links = ingredients.map(({ name, quantity }) => {
      const ingredientId = ingredientIds.get(normalizeName(name));
      if (ingredientId === undefined) throw new Error(`Не найден ингредиент «${name}»`);
      return { ingredientId, quantity };
    });

    // Один upsert Prisma выполняет целиком: рецепт без состава в базе не останется.
    await prisma.recipe.upsert({
      where: { slug: data.slug },
      create: { ...data, ingredients: { create: links } },
      update: { ...data, ingredients: { deleteMany: {}, create: links } },
    });
  }

  const updated = recipes.filter(({ slug }) => existingSlugs.has(slug)).length;
  console.log(`\nСоздано рецептов: ${recipes.length - updated}, обновлено: ${updated}`);
}

function printList(title: string, lines: string[]): void {
  if (lines.length === 0) return;
  console.log(`\n${title}: ${lines.length}`);
  for (const line of lines) console.log(`  - ${line}`);
}

async function main(): Promise<void> {
  const files = await readRecipeFiles();
  const known = new Map<string, KnownIngredient>(
    (await prisma.ingredient.findMany()).map(({ name, unit }) => [
      normalizeName(name),
      { name, unit },
    ]),
  );
  const { ready, newIngredients, errors: unitErrors } = matchAll(files.recipes, known);
  const errors = [...files.errors, ...unitErrors];

  console.log(`Рецептов без ошибок: ${ready.length}`);
  printList("Ошибки, эти рецепты пропущены", errors);
  printList(
    "Новые ингредиенты, проверь, нет ли таких же под другим именем",
    newIngredients.map(({ name, unit }) => `${name} (${unit})`),
  );
  printList(
    "Нет картинки",
    ready.filter(({ slug }) => !findImageUrl(slug)).map(({ slug }) => `${slug}.webp`),
  );

  printList(
    "Категория определена автоматически, проверь",
    ready
      .filter((recipe) => !recipe.category || !recipe.protein)
      .map(classify)
      .map(({ title, category, protein }) => `${title}: ${category}, ${protein}`),
  );

  if (checkOnly) {
    printList("Ссылка не открылась, проверь вручную", await findBrokenLinks(ready));
    console.log("\nЭто была проверка, база не изменилась.");
  } else {
    await save(ready.map(classify), newIngredients);
  }
  if (errors.length > 0) process.exitCode = 1;
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
