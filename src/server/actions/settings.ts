"use server";

import {
  toggleIngredientExcluded,
  updatePeopleCount,
} from "@/server/services/settings";
import { runAction } from "./runAction";
import { idSchema, peopleCountSchema } from "./schemas";

export async function updatePeopleCountAction(peopleCount: number) {
  return runAction(() =>
    updatePeopleCount(peopleCountSchema.parse(peopleCount)),
  );
}

export async function toggleIngredientExcludedAction(ingredientId: number) {
  return runAction(() =>
    toggleIngredientExcluded(idSchema.parse(ingredientId)),
  );
}
