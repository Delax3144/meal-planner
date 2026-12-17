// Печатает ингредиенты из базы, чтобы вставить их в промпт для ChatGPT.
// Запуск: npm run export:ingredients
import "dotenv/config";
import { prisma } from "../src/lib/prisma";

async function main(): Promise<void> {
  const ingredients = await prisma.ingredient.findMany();
  ingredients.sort((a, b) => a.name.localeCompare(b.name, "ru"));
  for (const { name, unit } of ingredients) console.log(`${name} — ${unit}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
