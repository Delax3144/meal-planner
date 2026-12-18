import type { Preferences } from "@/lib/planner/types";
import { prisma } from "@/lib/prisma";
import { UserError } from "@/server/errors";

// В таблице Settings всегда одна строка, с id = 1.
const SETTINGS_ID = 1;

type Settings = { peopleCount: number; preferences: Preferences };

const DEFAULT_PEOPLE_COUNT = 2;

/**
 * Возвращает настройки. Пока их не меняли, строки в базе может не быть.
 * Создавать её здесь нельзя: показ страницы не должен ничего записывать.
 */
export async function getSettings(): Promise<Settings> {
  const settings = await prisma.settings.findUnique({ where: { id: SETTINGS_ID } });
  return {
    peopleCount: settings?.peopleCount ?? DEFAULT_PEOPLE_COUNT,
    preferences: {
      maxCookTimeMinutes: settings?.maxCookTimeMinutes ?? null,
      excludedProteins: settings?.excludedProteins ?? [],
    },
  };
}

/** Меняет количество людей. Уже составленные планы не пересчитываются. */
export async function updatePeopleCount(peopleCount: number): Promise<void> {
  await prisma.settings.upsert({
    where: { id: SETTINGS_ID },
    update: { peopleCount },
    create: { id: SETTINGS_ID, peopleCount },
  });
}

/** Меняет пожелания к блюдам. Действует на новые планы и на замену блюд. */
export async function updatePreferences(changes: Partial<Preferences>): Promise<void> {
  await prisma.settings.upsert({
    where: { id: SETTINGS_ID },
    update: changes,
    create: { id: SETTINGS_ID, ...changes },
  });
}

/** Все ингредиенты для экрана настроек. */
export function getIngredients() {
  return prisma.ingredient.findMany({
    select: { id: true, name: true, isExcluded: true },
    orderBy: { name: "asc" },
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
