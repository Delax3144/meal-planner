// Наполняет базу начальными данными. Запуск: npx prisma db seed
// Скрипт можно запускать сколько угодно раз: дубликатов не будет.
import "dotenv/config"; // должен идти первым: загружает DATABASE_URL из .env
import { prisma } from "../src/lib/prisma";
import type { Unit } from "../src/generated/prisma/client";

type SeedIngredient = { name: string; unit: Unit; isStaple?: boolean };

type SeedRecipe = {
  title: string;
  steps: string[];
  cookTimeMinutes: number;
  servings: number;
  // Название ингредиента → количество на ВСЕ порции рецепта.
  ingredients: Record<string, number>;
};

// isStaple: true — базовый продукт, который обычно всегда есть дома.
const ingredients: SeedIngredient[] = [
  { name: "Соль", unit: "G", isStaple: true },
  { name: "Растительное масло", unit: "ML", isStaple: true },
  { name: "Куриное филе", unit: "G" },
  { name: "Рис", unit: "G" },
  { name: "Морковь", unit: "PCS" },
  { name: "Лук", unit: "PCS" },
  { name: "Яйцо", unit: "PCS" },
  { name: "Молоко 2%", unit: "ML" },
];

// ВРЕМЕННЫЕ рецепты-заглушки, чтобы проверить приложение.
// Их нужно заменить рецептами из проверенных источников.
const PLACEHOLDER_URL = "https://example.com/placeholder";

const recipes: SeedRecipe[] = [
  {
    title: "Курица с рисом",
    steps: [
      "Нарежь курицу кубиками, лук мелко, морковь натри.",
      "Обжарь курицу на масле 5 минут, добавь лук и морковь, жарь ещё 5 минут.",
      "Добавь промытый рис, соль и 600 мл воды.",
      "Туши под крышкой на слабом огне 20 минут, пока рис не впитает воду.",
    ],
    cookTimeMinutes: 40,
    servings: 4,
    ingredients: {
      "Куриное филе": 600,
      Рис: 300,
      Морковь: 2,
      Лук: 1,
      "Растительное масло": 30,
      Соль: 8,
    },
  },
  {
    title: "Омлет с овощами",
    steps: [
      "Нарежь лук, натри морковь и обжарь их на масле 5 минут.",
      "Взбей яйца с молоком и солью.",
      "Залей овощи и готовь под крышкой на слабом огне 7 минут.",
    ],
    cookTimeMinutes: 15,
    servings: 2,
    ingredients: {
      Яйцо: 4,
      "Молоко 2%": 100,
      Морковь: 1,
      Лук: 1,
      "Растительное масло": 15,
      Соль: 3,
    },
  },
];

async function main() {
  // upsert = update + insert: нашли строку — обновили, не нашли — создали.
  // update: {} значит «уже есть — не трогай», чтобы не сбросить настройки.
  await prisma.settings.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, peopleCount: 2 },
  });

  // Запоминаем id ингредиентов: ниже они нужны для связи с рецептами.
  const ingredientIds = new Map<string, number>();
  for (const ingredient of ingredients) {
    const saved = await prisma.ingredient.upsert({
      where: { name: ingredient.name },
      update: ingredient,
      create: ingredient,
    });
    ingredientIds.set(saved.name, saved.id);
  }

  for (const { ingredients: quantities, ...fields } of recipes) {
    const data = { ...fields, sourceUrl: PLACEHOLDER_URL };
    const links = Object.entries(quantities).map(([name, quantity]) => {
      const ingredientId = ingredientIds.get(name);
      if (ingredientId === undefined) {
        throw new Error(`Нет ингредиента «${name}» в списке ingredients`);
      }
      return { ingredientId, quantity };
    });

    // upsert ищет только по уникальному полю, а title в схеме не уникален.
    // Поэтому здесь то же самое вручную: ищем, затем обновляем или создаём.
    const existing = await prisma.recipe.findFirst({
      where: { title: data.title, sourceUrl: PLACEHOLDER_URL },
    });

    if (existing) {
      await prisma.recipe.update({
        where: { id: existing.id },
        // Старые строки состава удаляем и записываем заново.
        data: { ...data, ingredients: { deleteMany: {}, create: links } },
      });
    } else {
      await prisma.recipe.create({
        data: { ...data, ingredients: { create: links } },
      });
    }
  }

  console.log(
    `Готово: ингредиентов ${await prisma.ingredient.count()}, рецептов ${await prisma.recipe.count()}`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1; // сообщаем Prisma, что seed завершился ошибкой
  })
  // Закрываем соединения, иначе процесс может не завершиться сразу.
  .finally(() => prisma.$disconnect());
