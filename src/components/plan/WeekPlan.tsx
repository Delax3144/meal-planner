import Link from "next/link";
import { CookTime } from "@/components/CookTime";
import { DishImage } from "@/components/DishImage";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { pillClasses } from "@/components/ui/pill";
import { formatDay, formatWeekday } from "@/lib/format";
import type { DayView, MealView } from "@/lib/planner/planView";
import { MealLabel } from "./MealLabel";
import { SwapButton } from "./SwapButton";
import { TodayMeals } from "./TodayMeals";

type WeekPlanProps = { days: DayView[]; today: string };

export function WeekPlan({ days, today }: WeekPlanProps) {
  const todayMeals = days.find((day) => day.date === today)?.meals;

  return (
    <>
      {todayMeals && <TodayMeals today={today} meals={todayMeals} />}

      {/* Обычные ссылки на якоря: браузер сам прокрутит страницу к нужному дню. */}
      <nav aria-label="Дни недели" className="grid grid-cols-7 gap-1">
        {days.map(({ date }) => (
          <a
            key={date}
            href={`#day-${date}`}
            aria-label={`${formatWeekday(date, "long")}, ${formatDay(date)}`}
            aria-current={date === today ? "date" : undefined}
            className={pillClasses(date === today)}
          >
            {formatWeekday(date, "short")}
          </a>
        ))}
      </nav>

      {days.map(({ date, meals }) => (
        <Card key={date} id={`day-${date}`} className="scroll-mt-18">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-h3">{formatWeekday(date, "long")}</h2>
            <p className="text-small text-muted">{formatDay(date)}</p>
          </div>
          <ul className="divide-y divide-divider">
            {meals.map((meal) => (
              <MealRow key={meal.slotId} meal={meal} />
            ))}
          </ul>
        </Card>
      ))}
    </>
  );
}

function MealRow({ meal: { mealType, dish } }: { meal: MealView }) {
  if (!dish) {
    return (
      <li className="flex flex-col gap-1 py-3">
        <MealLabel mealType={mealType} />
        <span className="text-body text-muted">Нет блюда</span>
      </li>
    );
  }

  return (
    <li className="flex items-center gap-3 py-3">
      <Link
        href={`/recipes/${dish.recipeId}`}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-md"
      >
        <DishImage imageUrl={dish.imageUrl} />
        <span className="flex min-w-0 flex-col items-start gap-1">
          <span className="flex items-center gap-2">
            <MealLabel mealType={mealType} />
            {dish.isLeftover && <Chip>Остатки</Chip>}
          </span>
          <span className="text-body font-semibold">{dish.title}</span>
          <CookTime minutes={dish.cookTimeMinutes} isLeftover={dish.isLeftover} />
        </span>
      </Link>
      {/* Замена меняет блюдо во всех приёмах, поэтому кнопка только у первого. */}
      {!dish.isLeftover && (
        <SwapButton plannedDishId={dish.plannedDishId} title={dish.title} />
      )}
    </li>
  );
}
