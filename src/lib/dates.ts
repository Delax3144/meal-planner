// Работа с датами без времени. Дату храним строкой "2026-12-21": у строки нет
// часового пояса, поэтому она не «съедет» на соседний день.
// В Date превращаем только для базы: Prisma ждёт для DATE полночь по UTC.

const TIME_ZONE = "Europe/Warsaw";

/** "2026-12-21" → Date (полночь по UTC). */
export function isoToDate(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00.000Z`);
}

/** Date (полночь по UTC) → "2026-12-21". */
export function dateToIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(isoDate: string, days: number): string {
  const date = isoToDate(isoDate);
  date.setUTCDate(date.getUTCDate() + days);
  return dateToIso(date);
}

export function isMonday(isoDate: string): boolean {
  return isoToDate(isoDate).getUTCDay() === 1;
}

/** Понедельник той недели, в которую попадает дата. */
export function getMonday(isoDate: string): string {
  const weekday = isoToDate(isoDate).getUTCDay(); // 0 — воскресенье
  const daysSinceMonday = (weekday + 6) % 7;
  return addDays(isoDate, -daysSinceMonday);
}

/** Сегодняшняя дата в Польше, даже если сервер работает в другом поясе. */
export function getToday(now: Date = new Date()): string {
  // Локаль en-CA записывает дату как раз в виде 2026-12-21.
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(now);
}
