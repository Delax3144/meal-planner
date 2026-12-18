"use client";

import { X } from "lucide-react";
import { useOptimistic } from "react";
import { useAction } from "@/components/useAction";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { pillClasses } from "@/components/ui/pill";
import { Segmented } from "@/components/ui/Segmented";
import { cn } from "@/lib/cn";
import type { Preferences } from "@/lib/planner/types";
import {
  COOK_TIME_LIMITS,
  EXCLUDABLE_PROTEINS,
  type Protein,
  PROTEIN_LABELS,
} from "@/lib/recipes/types";
import {
  updateExcludedProteinsAction,
  updateMaxCookTimeAction,
} from "@/server/actions/settings";

const TIME_OPTIONS = [
  { value: null, label: "Любое" },
  ...COOK_TIME_LIMITS.map((minutes) => ({ value: minutes, label: `До ${minutes}` })),
];

type DishPreferencesProps = {
  preferences: Preferences;
  /** Сколько рецептов подходит под все настройки сразу. */
  matching: number;
  total: number;
};

export function DishPreferences({ preferences, matching, total }: DishPreferencesProps) {
  const { run, error } = useAction();
  const [shown, showChanges] = useOptimistic(
    preferences,
    (current, changes: Partial<Preferences>) => ({ ...current, ...changes }),
  );

  function changeTime(maxCookTimeMinutes: number | null) {
    run(
      () => updateMaxCookTimeAction(maxCookTimeMinutes),
      () => showChanges({ maxCookTimeMinutes }),
    );
  }

  function toggleProtein(protein: Protein) {
    const excludedProteins = shown.excludedProteins.includes(protein)
      ? shown.excludedProteins.filter((item) => item !== protein)
      : [...shown.excludedProteins, protein];
    run(
      () => updateExcludedProteinsAction(excludedProteins),
      () => showChanges({ excludedProteins }),
    );
  }

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-h3">Какие блюда предлагать</h2>
        <Chip>
          {matching} из {total}
        </Chip>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-small font-semibold">Время готовки, минут</h3>
        <Segmented
          label="Время готовки"
          options={TIME_OPTIONS}
          value={shown.maxCookTimeMinutes}
          onValueChange={changeTime}
        />
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-small font-semibold">Не едим</h3>
        <div role="group" aria-label="Не едим" className="grid grid-cols-2 gap-2">
          {EXCLUDABLE_PROTEINS.map((protein) => {
            const isExcluded = shown.excludedProteins.includes(protein);
            return (
              <button
                key={protein}
                type="button"
                aria-pressed={isExcluded}
                onClick={() => toggleProtein(protein)}
                className={cn(pillClasses(isExcluded, "exclude"), "px-4")}
              >
                {isExcluded && <X aria-hidden />}
                {PROTEIN_LABELS[protein]}
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-small text-muted">
        Под настройки подходит рецептов: {matching} из {total}. Если их мало, часть
        приёмов в плане останется пустой.
      </p>
      <ErrorMessage>{error}</ErrorMessage>
    </Card>
  );
}
