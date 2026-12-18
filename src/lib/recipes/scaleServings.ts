import type { Unit } from "@/generated/prisma/client";

const COMMON_SERVINGS = [2, 4, 6];

/** Варианты порций на странице рецепта: 2, 4, 6 и сколько в оригинале. */
export function getServingOptions(original: number): number[] {
  return [...new Set([...COMMON_SERVINGS, original])].sort((a, b) => a - b);
}

/** Пересчитывает количество продукта и округляет так, чтобы его можно было отмерить. */
export function scaleQuantity(
  quantity: number,
  unit: Unit,
  fromServings: number,
  toServings: number,
): number {
  if (fromServings === toServings) return quantity; // оригинал не округляем
  const scaled = (quantity * toServings) / fromServings;

  // Штуки — до половинок: «0,67 луковицы» не отрезать.
  if (unit === "PCS") return Math.max(0.5, Math.round(scaled * 2) / 2);
  if (scaled >= 10) return Math.round(scaled);
  return Math.max(0.1, Math.round(scaled * 10) / 10);
}
