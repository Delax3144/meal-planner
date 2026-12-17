// Готовит план из базы к показу: группирует приёмы по дням и находит остатки.
import { dateToIso } from "../dates";
import type { MealType } from "./types";

type SlotFromDb = {
  id: number;
  date: Date;
  mealType: MealType;
  plannedDish: {
    id: number;
    recipe: {
      id: number;
      title: string;
      cookTimeMinutes: number;
      imageUrl: string | null;
    };
  } | null;
};

export type MealView = {
  slotId: number;
  mealType: MealType;
  dish: {
    plannedDishId: number;
    recipeId: number;
    title: string;
    cookTimeMinutes: number;
    imageUrl: string | null;
    /** true, если блюдо уже приготовили в один из прошлых приёмов. */
    isLeftover: boolean;
  } | null;
};

export type DayView = { date: string; meals: MealView[] };

/** slots должны идти по порядку: по дате, обед раньше ужина. */
export function buildDays(slots: SlotFromDb[]): DayView[] {
  const days = new Map<string, MealView[]>();
  const cookedDishIds = new Set<number>();

  for (const { id, date, mealType, plannedDish } of slots) {
    const isoDate = dateToIso(date);
    const meals = days.get(isoDate) ?? [];
    meals.push({
      slotId: id,
      mealType,
      dish: plannedDish && {
        plannedDishId: plannedDish.id,
        recipeId: plannedDish.recipe.id,
        title: plannedDish.recipe.title,
        cookTimeMinutes: plannedDish.recipe.cookTimeMinutes,
        imageUrl: plannedDish.recipe.imageUrl,
        isLeftover: cookedDishIds.has(plannedDish.id),
      },
    });
    days.set(isoDate, meals);
    if (plannedDish) cookedDishIds.add(plannedDish.id);
  }

  return Array.from(days, ([date, meals]) => ({ date, meals }));
}

/** Среднее время на одно блюдо. Каждое блюдо готовим один раз, поэтому остатки не считаем. */
export function getAverageCookTime(
  dishes: { recipe: { cookTimeMinutes: number } }[],
): number {
  if (dishes.length === 0) return 0;
  const total = dishes.reduce((sum, dish) => sum + dish.recipe.cookTimeMinutes, 0);
  return Math.round(total / dishes.length);
}
