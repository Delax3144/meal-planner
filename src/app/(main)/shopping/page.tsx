import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { WeekHeader } from "@/components/WeekHeader";
import { WeekSwitch } from "@/components/WeekSwitch";
import { getWeekPlan } from "@/server/services/plans";
import { getSettings } from "@/server/services/settings";
import { getShoppingList } from "@/server/services/shopping";
import { getSelectedWeek } from "@/server/services/week";
import { ShoppingList } from "./ShoppingList";

export const metadata: Metadata = { title: "Список покупок" };

type SearchParams = PageProps<"/shopping">["searchParams"];

export default function ShoppingPage({ searchParams }: PageProps<"/shopping">) {
  return (
    <Suspense
      fallback={
        <>
          <Skeleton className="h-20" />
          <Skeleton className="h-13 rounded-full" />
          <Skeleton className="h-96" />
        </>
      }
    >
      <ShoppingContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ShoppingContent({ searchParams }: { searchParams: SearchParams }) {
  // Ниже берём сегодняшнюю дату: io() говорит Next.js узнавать её при каждом запросе,
  // а не один раз при сборке.
  await io();
  const { choice, weekStart } = await getSelectedWeek((await searchParams).week);
  const [{ peopleCount }, plan] = await Promise.all([
    getSettings(),
    getWeekPlan(weekStart),
  ]);

  return (
    <>
      <WeekHeader
        title="Список покупок"
        weekStart={weekStart}
        peopleCount={peopleCount}
        illustration={{ src: "/illustrations/groceries.svg", width: 85, height: 72 }}
      />
      <WeekSwitch path="/shopping" selected={choice} />
      {plan ? (
        <ShoppingList planId={plan.id} items={await getShoppingList(plan.id)} />
      ) : (
        <EmptyState
          title="Покупать пока нечего"
          text="Список появится, когда ты выберешь план на эту неделю."
        >
          <Link
            href={`/plan?week=${choice}`}
            className="flex min-h-11 items-center font-semibold text-primary"
          >
            Перейти к плану
          </Link>
        </EmptyState>
      )}
    </>
  );
}
