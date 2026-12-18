import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";
import { GenerateButton } from "@/components/plan/GenerateButton";
import { PlanVariants } from "@/components/plan/PlanVariants";
import { WeekPlan } from "@/components/plan/WeekPlan";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { WeekHeader } from "@/components/WeekHeader";
import { WeekSwitch } from "@/components/WeekSwitch";
import { buildDays, getAverageCookTime } from "@/lib/planner/planView";
import { getProposedPlans, getWeekPlan } from "@/server/services/plans";
import { getSettings } from "@/server/services/settings";
import { getSelectedWeek } from "@/server/services/week";

export const metadata: Metadata = { title: "План на неделю" };

type SearchParams = PageProps<"/plan">["searchParams"];

export default function PlanPage({ searchParams }: PageProps<"/plan">) {
  return (
    <Suspense fallback={<PlanSkeleton />}>
      <PlanContent searchParams={searchParams} />
    </Suspense>
  );
}

async function PlanContent({ searchParams }: { searchParams: SearchParams }) {
  // Ниже берём сегодняшнюю дату: io() говорит Next.js узнавать её при каждом запросе,
  // а не один раз при сборке.
  await io();
  const { choice, weekStart, today } = await getSelectedWeek((await searchParams).week);
  const { peopleCount } = await getSettings();

  return (
    <>
      <WeekHeader
        title="План на неделю"
        weekStart={weekStart}
        peopleCount={peopleCount}
        illustration={{ src: "/illustrations/plate.svg", width: 92, height: 56 }}
      />
      <WeekSwitch path="/plan" selected={choice} />
      <WeekContent weekStart={weekStart} today={today} />
    </>
  );
}

/** План выбран → неделя. Есть варианты → выбор. Ничего нет → «Составить план». */
async function WeekContent({ weekStart, today }: { weekStart: string; today: string }) {
  const plan = await getWeekPlan(weekStart);
  if (plan) return <WeekPlan days={buildDays(plan.slots)} today={today} />;

  const proposed = await getProposedPlans(weekStart);
  if (proposed.length > 0) {
    return (
      <>
        <PlanVariants
          variants={proposed.map(({ id, dishes, slots }) => ({
            id,
            averageCookTime: getAverageCookTime(dishes),
            days: buildDays(slots),
          }))}
        />
        <GenerateButton weekStart={weekStart} hasVariants />
      </>
    );
  }

  return (
    <EmptyState
      title="Плана пока нет"
      text="Составим три варианта обедов и ужинов, а ты выберешь один."
    >
      <GenerateButton weekStart={weekStart} />
    </EmptyState>
  );
}

function PlanSkeleton() {
  return (
    <>
      <Skeleton className="h-20" />
      <Skeleton className="h-13 rounded-full" />
      <Skeleton className="h-72" />
      <Skeleton className="h-48" />
    </>
  );
}
