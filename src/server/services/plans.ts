import type { Prisma } from "@/generated/prisma/client";
import { addDays, isMonday, isoToDate } from "@/lib/dates";
import { generateVariants } from "@/lib/planner/generatePlan";
import { pickReplacement } from "@/lib/planner/pickReplacement";
import { isLongRecipe } from "@/lib/planner/rules";
import type { WeekPlanDraft } from "@/lib/planner/types";
import { prisma } from "@/lib/prisma";
import { UserError } from "@/server/errors";
import { loadLastWeekRecipeIds, loadRecipesForPlanning } from "./recipes";
import { getSettings } from "./settings";

// Транзакция: либо выполняются все запросы внутри, либо ни один.
// Serializable — самый строгий уровень: если две транзакции одновременно
// меняют одно и то же, база отменит одну из них. Так два быстрых нажатия
// на кнопку не создадут два выбранных плана на одну неделю.
const TRANSACTION_OPTIONS = {
  isolationLevel: "Serializable",
  maxWait: 10_000, // мс ждём свободное соединение: Neon «просыпается» не сразу
  timeout: 20_000, // мс на всю транзакцию
} as const;

// Что загружать вместе с планом для экранов.
const planInclude = {
  dishes: { include: { recipe: true }, orderBy: { id: "asc" } },
  slots: {
    include: { plannedDish: { include: { recipe: true } } },
    // В enum MealType обед стоит раньше ужина, поэтому порядок дня верный.
    orderBy: [{ date: "asc" }, { mealType: "asc" }],
  },
} satisfies Prisma.WeekPlanInclude;

/** Предложенные варианты недели. weekStart — понедельник, "2026-12-21". */
export function getProposedPlans(weekStart: string) {
  return prisma.weekPlan.findMany({
    where: { weekStart: isoToDate(weekStart), status: "PROPOSED" },
    include: planInclude,
    orderBy: { id: "asc" },
  });
}

/** Выбранный план недели или null, если его ещё нет. */
export function getWeekPlan(weekStart: string) {
  return prisma.weekPlan.findFirst({
    where: { weekStart: isoToDate(weekStart), status: "CHOSEN" },
    include: planInclude,
  });
}

/**
 * Составляет до 3 вариантов недели и сохраняет их. Прошлые варианты
 * на эту неделю удаляет. Возвращает, сколько вариантов получилось.
 */
export async function generateWeekPlans(weekStart: string): Promise<number> {
  if (!isMonday(weekStart)) {
    throw new UserError("Неделя должна начинаться с понедельника");
  }
  const weekStartDate = isoToDate(weekStart);
  const { peopleCount, preferences } = await getSettings();

  return prisma.$transaction(async (tx) => {
    await assertNoChosenPlan(tx, weekStartDate);
    await tx.weekPlan.deleteMany({
      where: { weekStart: weekStartDate, status: "PROPOSED" },
    });

    const variants = generateVariants({
      recipes: await loadRecipesForPlanning(tx),
      peopleCount,
      preferences,
      lastWeekRecipeIds: await loadLastWeekRecipeIds(tx, weekStartDate),
    }).filter((variant) => variant.dishes.length > 0);

    if (variants.length === 0) {
      // Ошибка отменяет транзакцию, поэтому старые варианты не пропадут.
      throw new UserError(
        "Нет подходящих рецептов. Ослабь ограничения в настройках и попробуй ещё раз",
      );
    }

    for (const variant of variants) {
      await saveVariant(tx, weekStart, variant);
    }
    return variants.length;
  }, TRANSACTION_OPTIONS);
}

/** Делает вариант выбранным планом недели, остальные варианты удаляет. */
export async function choosePlan(planId: number): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const plan = await tx.weekPlan.findUnique({ where: { id: planId } });
    if (!plan) throw new UserError("План не найден");
    if (plan.status === "CHOSEN") return; // повторное нажатие — не ошибка

    await assertNoChosenPlan(tx, plan.weekStart);
    await tx.weekPlan.update({
      where: { id: planId },
      data: { status: "CHOSEN" },
    });
    await tx.weekPlan.deleteMany({
      where: { weekStart: plan.weekStart, status: "PROPOSED" },
    });
  }, TRANSACTION_OPTIONS);
}

/** Меняет блюдо на другое случайное. Приёмы в календаре остаются те же. */
export async function swapDish(plannedDishId: number): Promise<void> {
  const { peopleCount, preferences } = await getSettings();

  await prisma.$transaction(async (tx) => {
    const dish = await tx.plannedDish.findUnique({
      where: { id: plannedDishId },
      include: {
        slots: true,
        weekPlan: { include: { dishes: { include: { recipe: true } } } },
      },
    });
    if (!dish) throw new UserError("Блюдо не найдено");

    const { weekPlan } = dish;
    const otherDishes = weekPlan.dishes.filter((item) => item.id !== dish.id);
    const meals = dish.slots.length;

    const replacement = pickReplacement({
      recipes: await loadRecipesForPlanning(tx),
      peopleCount,
      meals,
      preferences,
      forbiddenRecipeIds: [
        ...weekPlan.dishes.map((item) => item.recipeId),
        ...(await loadLastWeekRecipeIds(tx, weekPlan.weekStart)),
      ],
      otherLongRecipeCount: otherDishes.filter((item) =>
        isLongRecipe(item.recipe),
      ).length,
    });
    if (!replacement) throw new UserError("Нет подходящих рецептов для замены");

    await tx.plannedDish.update({
      where: { id: dish.id },
      data: { recipeId: replacement.id, servings: meals * peopleCount },
    });

    // Продуктов нового блюда могло понадобиться больше, чем уже купили,
    // поэтому отметки «куплено» с них снимаем: список надо проверить заново.
    await tx.purchaseMark.deleteMany({
      where: {
        weekPlanId: weekPlan.id,
        ingredient: { recipes: { some: { recipeId: replacement.id } } },
      },
    });
  }, TRANSACTION_OPTIONS);
}

async function assertNoChosenPlan(
  tx: Prisma.TransactionClient,
  weekStart: Date,
): Promise<void> {
  const chosen = await tx.weekPlan.findFirst({
    where: { weekStart, status: "CHOSEN" },
  });
  if (chosen) throw new UserError("План на эту неделю уже выбран");
}

/** Сохраняет один вариант: план, его блюда и 14 приёмов с датами. */
async function saveVariant(
  tx: Prisma.TransactionClient,
  weekStart: string,
  variant: WeekPlanDraft,
): Promise<void> {
  const plan = await tx.weekPlan.create({
    data: {
      weekStart: isoToDate(weekStart),
      status: "PROPOSED",
      dishes: {
        create: variant.dishes.map(({ recipeId, servings }) => ({
          recipeId,
          servings,
        })),
      },
    },
    include: { dishes: true },
  });

  // Приёмам нужны id блюд из базы. Находим их по рецепту: он в плане не повторяется.
  const dishIdByRecipe = new Map(
    plan.dishes.map((dish) => [dish.recipeId, dish.id]),
  );

  await tx.mealSlot.createMany({
    data: variant.slots.map((slot) => ({
      weekPlanId: plan.id,
      date: isoToDate(addDays(weekStart, slot.dayIndex)),
      mealType: slot.mealType,
      plannedDishId:
        slot.dishIndex === null
          ? null
          : dishIdByRecipe.get(variant.dishes[slot.dishIndex].recipeId),
    })),
  });
}
