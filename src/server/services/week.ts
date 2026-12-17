import { getToday, isoToDate } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { getDefaultWeek, getWeekStart, type WeekChoice } from "@/lib/week";

export type SelectedWeek = {
  choice: WeekChoice;
  weekStart: string;
  today: string;
};

/** Неделя из адреса страницы (?week=next) или подходящая по умолчанию. */
export async function getSelectedWeek(
  weekParam: string | string[] | undefined,
): Promise<SelectedWeek> {
  const today = getToday();
  const choice =
    weekParam === "current" || weekParam === "next"
      ? weekParam
      : getDefaultWeek(today, await hasChosenPlan(getWeekStart("current", today)));

  return { choice, weekStart: getWeekStart(choice, today), today };
}

async function hasChosenPlan(weekStart: string): Promise<boolean> {
  const count = await prisma.weekPlan.count({
    where: { weekStart: isoToDate(weekStart), status: "CHOSEN" },
  });
  return count > 0;
}
