import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/cn";
import type { MealType } from "@/lib/planner/types";

/** Подпись «Обед» с солнцем или «Ужин» с луной. */
export function MealLabel({ mealType }: { mealType: MealType }) {
  const isLunch = mealType === "LUNCH";
  const Icon = isLunch ? Sun : Moon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-caption",
        isLunch ? "text-secondary" : "text-primary",
      )}
    >
      <Icon aria-hidden className="size-4" />
      {isLunch ? "Обед" : "Ужин"}
    </span>
  );
}
