"use client";

import { Clock } from "lucide-react";
import { useState } from "react";
import { CookTime } from "@/components/CookTime";
import { useAction } from "@/components/useAction";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Segmented } from "@/components/ui/Segmented";
import { formatWeekday } from "@/lib/format";
import type { DayView } from "@/lib/planner/planView";
import { choosePlanAction } from "@/server/actions/plans";
import { MealLabel } from "./MealLabel";

type PlanVariantsProps = {
  variants: { id: number; averageCookTime: number; days: DayView[] }[];
};

export function PlanVariants({ variants }: PlanVariantsProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const { run, isPending, error } = useAction();
  // После «Другие варианты» их может стать меньше, тогда берём первый.
  const selected = variants[selectedIndex] ?? variants[0];
  const emptyCount = selected.days
    .flatMap((day) => day.meals)
    .filter((meal) => !meal.dish).length;

  return (
    <>
      <Segmented
        label="Варианты плана"
        options={variants.map((_, index) => ({ value: index, label: `Вариант ${index + 1}` }))}
        value={variants.indexOf(selected)}
        onValueChange={setSelectedIndex}
      />

      <Card className="flex flex-col gap-4">
        <p className="flex items-center gap-2 text-small text-muted">
          <Clock aria-hidden className="size-4" />
          В среднем {selected.averageCookTime} мин на блюдо
        </p>
        {emptyCount > 0 && (
          <p className="rounded-md bg-secondary-soft p-3 text-small text-secondary-pressed">
            Не хватило подходящих рецептов, пустых приёмов: {emptyCount}. Ослабь
            ограничения в настройках, и план заполнится целиком.
          </p>
        )}
        <VariantTable days={selected.days} />
        <Button
          fullWidth
          disabled={isPending}
          onClick={() => run(() => choosePlanAction(selected.id))}
        >
          {isPending ? "Сохраняем…" : "Выбрать этот план"}
        </Button>
        <ErrorMessage>{error}</ErrorMessage>
      </Card>
    </>
  );
}

function VariantTable({ days }: { days: DayView[] }) {
  return (
    <table className="w-full table-fixed text-left">
      <thead className="bg-background">
        <tr>
          <th scope="col" className="w-10 rounded-l-md p-2">
            <span className="sr-only">День</span>
          </th>
          <th scope="col" className="p-2">
            <MealLabel mealType="LUNCH" />
          </th>
          <th scope="col" className="rounded-r-md p-2">
            <MealLabel mealType="DINNER" />
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-divider">
        {days.map(({ date, meals }) => (
          <tr key={date} className="align-top">
            <th scope="row" className="p-2 text-small font-semibold text-primary">
              {formatWeekday(date, "short")}
            </th>
            {meals.map(({ slotId, dish }) => (
              <td key={slotId} className="p-2">
                {dish ? (
                  <div className="flex flex-col items-start gap-1">
                    <span className="text-small">{dish.title}</span>
                    {dish.isLeftover ? (
                      <Chip>Остатки</Chip>
                    ) : (
                      <CookTime minutes={dish.cookTimeMinutes} />
                    )}
                  </div>
                ) : (
                  <span className="text-small text-muted">Нет блюда</span>
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
