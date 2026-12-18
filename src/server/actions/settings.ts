"use server";

import type { Protein } from "@/lib/recipes/types";
import {
  toggleIngredientExcluded,
  updatePeopleCount,
  updatePreferences,
} from "@/server/services/settings";
import { runAction } from "./runAction";
import {
  excludedProteinsSchema,
  idSchema,
  maxCookTimeSchema,
  peopleCountSchema,
} from "./schemas";

export async function updatePeopleCountAction(peopleCount: number) {
  return runAction(() =>
    updatePeopleCount(peopleCountSchema.parse(peopleCount)),
  );
}

export async function updateMaxCookTimeAction(minutes: number | null) {
  return runAction(() =>
    updatePreferences({ maxCookTimeMinutes: maxCookTimeSchema.parse(minutes) }),
  );
}

export async function updateExcludedProteinsAction(proteins: Protein[]) {
  return runAction(() =>
    updatePreferences({ excludedProteins: excludedProteinsSchema.parse(proteins) }),
  );
}

export async function toggleIngredientExcludedAction(ingredientId: number) {
  return runAction(() =>
    toggleIngredientExcluded(idSchema.parse(ingredientId)),
  );
}
