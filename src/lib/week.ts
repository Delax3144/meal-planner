// Какую неделю показывать на экранах плана и покупок.
import { addDays, getMonday, isoToDate } from "./dates";

export type WeekChoice = "current" | "next";

/** Понедельник текущей или следующей недели. */
export function getWeekStart(choice: WeekChoice, today: string): string {
  const monday = getMonday(today);
  return choice === "current" ? monday : addDays(monday, 7);
}

/**
 * Неделя, которую открываем, если пользователь её не выбрал сам.
 * План на текущую неделю есть — показываем его. Если нет, то с пятницы
 * предлагаем следующую: составлять план на прошедшие дни уже поздно.
 */
export function getDefaultWeek(
  today: string,
  hasCurrentPlan: boolean,
): WeekChoice {
  if (hasCurrentPlan) return "current";
  const weekday = isoToDate(today).getUTCDay(); // 0 — воскресенье, 5 — пятница
  return weekday === 0 || weekday >= 5 ? "next" : "current";
}
