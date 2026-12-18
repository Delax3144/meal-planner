import Link from "next/link";
import { CookTime } from "@/components/CookTime";
import { DishImage } from "@/components/DishImage";
import { Card } from "@/components/ui/Card";
import { formatDay } from "@/lib/format";
import type { MealView } from "@/lib/planner/planView";
import { MealLabel } from "./MealLabel";

/** Главное на экране плана: что едим сегодня. Нажатие открывает рецепт. */
export function TodayMeals({ today, meals }: { today: string; meals: MealView[] }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="flex items-baseline justify-between gap-2 text-h2">
        Сегодня
        <span className="text-small font-normal text-muted">{formatDay(today)}</span>
      </h2>
      <ul className="grid grid-cols-2 gap-3">
        {meals.map((meal) => (
          <li key={meal.slotId} className="animate-enter">
            <TodayMeal meal={meal} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function TodayMeal({ meal: { mealType, dish } }: { meal: MealView }) {
  if (!dish) {
    return (
      <Card className="flex h-full flex-col gap-2">
        <MealLabel mealType={mealType} />
        <p className="text-body text-muted">Нет блюда</p>
      </Card>
    );
  }

  return (
    <Link href={`/recipes/${dish.recipeId}`} className="block h-full rounded-lg">
      <Card interactive flush className="flex h-full flex-col">
        <DishImage imageUrl={dish.imageUrl} size="card" eager />
        <div className="flex flex-1 flex-col gap-1 p-3">
          <MealLabel mealType={mealType} />
          <h3 className="flex-1 text-small font-semibold">{dish.title}</h3>
          <CookTime minutes={dish.cookTimeMinutes} isLeftover={dish.isLeftover} />
        </div>
      </Card>
    </Link>
  );
}
