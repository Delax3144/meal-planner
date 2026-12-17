// Сквозная проверка: проходит путь пользователя на настоящей базе.
// Запуск: npm run smoke. Всё, что скрипт создал, он в конце удаляет.
import "dotenv/config";
import { addDays, dateToIso, getMonday, getToday, isoToDate } from "../src/lib/dates";
import { prisma } from "../src/lib/prisma";
import {
  choosePlan,
  generateWeekPlans,
  getProposedPlans,
  getWeekPlan,
  swapDish,
} from "../src/server/services/plans";
import { getRecipe } from "../src/server/services/recipes";
import { getSettings } from "../src/server/services/settings";
import { getShoppingList, togglePurchase } from "../src/server/services/shopping";

const UNIT_LABELS = { G: "г", ML: "мл", PCS: "шт." };
const MEAL_LABELS = { LUNCH: "обед", DINNER: "ужин" };

function check(condition: boolean, description: string): void {
  if (!condition) throw new Error(`Проверка не прошла: ${description}`);
  console.log(`  ✓ ${description}`);
}

/** Ближайшая будущая неделя без планов: настоящие планы скрипт не трогает. */
async function findFreeWeek(): Promise<string> {
  let weekStart = addDays(getMonday(getToday()), 7);
  while (
    (await prisma.weekPlan.count({
      where: { weekStart: isoToDate(weekStart) },
    })) > 0
  ) {
    weekStart = addDays(weekStart, 7);
  }
  return weekStart;
}

async function printWeek(weekStart: string): Promise<void> {
  const plan = await getWeekPlan(weekStart);
  for (const slot of plan?.slots ?? []) {
    const dish = slot.plannedDish;
    const text = dish ? `${dish.recipe.title} (порций: ${dish.servings})` : "—";
    console.log(`  ${dateToIso(slot.date)} ${MEAL_LABELS[slot.mealType]}: ${text}`);
  }
}

async function runChecks(weekStart: string): Promise<void> {
  const settings = await getSettings();
  console.log(`Неделя с ${weekStart}, людей: ${settings.peopleCount}`);

  console.log("\n1. Составляем варианты");
  await generateWeekPlans(weekStart);
  await generateWeekPlans(weekStart); // второй раз: старые варианты заменяются
  const variants = await getProposedPlans(weekStart);
  check(variants.length === 3, "после двух запусков в базе ровно 3 варианта");
  check(
    variants.every((plan) => plan.slots.length === 14),
    "в каждом варианте 14 приёмов",
  );
  for (const plan of variants) {
    console.log(`  #${plan.id}: ${plan.dishes.map((d) => d.recipe.title).join(", ")}`);
  }

  console.log("\n2. Выбираем первый вариант");
  await choosePlan(variants[0].id);
  const chosen = await getWeekPlan(weekStart);
  if (!chosen) throw new Error("Выбранный план не найден");
  check(chosen.id === variants[0].id, "план выбран");
  check((await getProposedPlans(weekStart)).length === 0, "остальные удалены");
  const refusal = await generateWeekPlans(weekStart).catch((e: Error) => e.message);
  check(
    refusal === "План на эту неделю уже выбран",
    "составить новые варианты на эту неделю нельзя",
  );
  await printWeek(weekStart);

  console.log("\n3. Меняем первое блюдо");
  const before = chosen.dishes[0];
  await swapDish(before.id);
  const after = (await getWeekPlan(weekStart))?.dishes.find((d) => d.id === before.id);
  if (!after) throw new Error("Блюдо после замены не найдено");
  console.log(`  ${before.recipe.title} → ${after.recipe.title}`);
  check(after.recipeId !== before.recipeId, "рецепт другой");
  check(after.servings === before.servings, "число порций прежнее");
  check((await getRecipe(after.recipeId)) !== null, "новый рецепт открывается");
  await printWeek(weekStart);

  console.log("\n4. Список покупок");
  const [firstItem] = await getShoppingList(chosen.id);
  await togglePurchase(chosen.id, firstItem.ingredientId);
  const list = await getShoppingList(chosen.id);
  for (const item of list) {
    const mark = item.isBought ? "x" : " ";
    console.log(`  [${mark}] ${item.name}: ${item.quantity} ${UNIT_LABELS[item.unit]}`);
  }
  check(list[0].isBought, "отметка «куплено» появилась");
  await togglePurchase(chosen.id, firstItem.ingredientId);
  check(!(await getShoppingList(chosen.id))[0].isBought, "отметка снимается");
}

async function main(): Promise<void> {
  const weekStart = await findFreeWeek();
  try {
    await runChecks(weekStart);
    console.log("\nВсё работает.");
  } finally {
    // Неделя была пустой, значит все планы на ней создал этот скрипт.
    // Блюда, приёмы и отметки удалятся вместе с планом (onDelete: Cascade).
    const { count } = await prisma.weekPlan.deleteMany({
      where: { weekStart: isoToDate(weekStart) },
    });
    console.log(`Удалено тестовых планов: ${count}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
