// Наполняет базу начальными данными. Запуск: npx prisma db seed
// Скрипт можно запускать сколько угодно раз: дубликатов не будет.
// Сами рецепты загружает npm run import:recipes из data/recipes.
import "dotenv/config"; // должен идти первым: загружает DATABASE_URL из .env
import { prisma } from "../src/lib/prisma";
import type { Unit } from "../src/generated/prisma/client";

type SeedIngredient = { name: string; unit: Unit };

// Продукты, которые всегда есть дома: в список покупок они не попадают.
// Остальные ингредиенты создаёт импорт рецептов.
const staples: SeedIngredient[] = [
  { name: "Соль", unit: "G" },
  { name: "Сахар", unit: "G" },
  { name: "Чёрный перец", unit: "G" },
  { name: "Растительное масло", unit: "ML" },
  // Пряности из настоящих рецептов (решение от 18.12.2026).
  { name: "Сладкая паприка", unit: "G" },
  { name: "Острая паприка", unit: "G" },
  { name: "Хлопья чили", unit: "G" },
];

async function main() {
  // upsert = update + insert: нашли строку — обновили, не нашли — создали.
  // update: {} значит «уже есть — не трогай», чтобы не сбросить настройки.
  await prisma.settings.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, peopleCount: 2 },
  });

  for (const staple of staples) {
    const data = { ...staple, isStaple: true };
    await prisma.ingredient.upsert({
      where: { name: staple.name },
      update: data,
      create: data,
    });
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
  .finally(() => prisma.$disconnect());
