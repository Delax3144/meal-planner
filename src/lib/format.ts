// Превращает данные в текст для экрана.
import type { Unit } from "@/generated/prisma/client";
import { addDays, isoToDate } from "./dates";

const numberFormat = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });

// timeZone: "UTC" обязателен: наши даты — это полночь по UTC,
// в другом поясе они могли бы стать соседним днём.
const dayFormat = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});
const weekdayFormats = {
  long: new Intl.DateTimeFormat("ru-RU", { weekday: "long", timeZone: "UTC" }),
  short: new Intl.DateTimeFormat("ru-RU", { weekday: "short", timeZone: "UTC" }),
};

/** 1200 г → "1,2 кг", 250 мл → "250 мл", 3 → "3 шт." */
export function formatQuantity(quantity: number, unit: Unit): string {
  if (unit === "PCS") return `${numberFormat.format(quantity)} шт.`;
  const [small, big] = unit === "G" ? ["г", "кг"] : ["мл", "л"];
  return quantity >= 1000
    ? `${numberFormat.format(quantity / 1000)} ${big}`
    : `${numberFormat.format(quantity)} ${small}`;
}

/** "2026-12-21" → "21 декабря" */
export function formatDay(isoDate: string): string {
  return dayFormat.format(isoToDate(isoDate));
}

/** "2026-12-21" → "Понедельник" или "Пн" */
export function formatWeekday(isoDate: string, length: "long" | "short"): string {
  const weekday = weekdayFormats[length].format(isoToDate(isoDate));
  return weekday[0].toUpperCase() + weekday.slice(1);
}

/** Неделя с понедельника: "21–27 декабря" или "28 декабря – 3 января" */
export function formatWeekRange(weekStart: string): string {
  return dayFormat.formatRange(
    isoToDate(weekStart),
    isoToDate(addDays(weekStart, 6)),
  );
}

const PEOPLE_LABELS = ["На одного", "На двоих", "На троих", "На четверых"];

export function formatPeople(peopleCount: number): string {
  return PEOPLE_LABELS[peopleCount - 1] ?? `На ${peopleCount} человек`;
}
