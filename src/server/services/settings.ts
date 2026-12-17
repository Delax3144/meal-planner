import { prisma } from "@/lib/prisma";
import { UserError } from "@/server/errors";

// В таблице Settings всегда одна строка, с id = 1.
const SETTINGS_ID = 1;

/** Возвращает настройки. Если строки ещё нет, создаёт её со значениями из схемы. */
export function getSettings() {
  return prisma.settings.upsert({
    where: { id: SETTINGS_ID },
    update: {},
    create: { id: SETTINGS_ID },
  });
}

/** Меняет количество людей. Уже составленные планы не пересчитываются. */
export async function updatePeopleCount(peopleCount: number): Promise<void> {
  await prisma.settings.upsert({
    where: { id: SETTINGS_ID },
    update: { peopleCount },
    create: { id: SETTINGS_ID, peopleCount },
  });
}

/** Исключает ингредиент из будущих планов или возвращает его обратно. */
export async function toggleIngredientExcluded(
  ingredientId: number,
): Promise<void> {
  const ingredient = await prisma.ingredient.findUnique({
    where: { id: ingredientId },
  });
  if (!ingredient) throw new UserError("Ингредиент не найден");

  await prisma.ingredient.update({
    where: { id: ingredientId },
    data: { isExcluded: !ingredient.isExcluded },
  });
}
