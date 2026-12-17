"use server";

import { togglePurchase } from "@/server/services/shopping";
import { runAction } from "./runAction";
import { idSchema } from "./schemas";

export async function togglePurchaseAction(
  planId: number,
  ingredientId: number,
) {
  return runAction(() =>
    togglePurchase(idSchema.parse(planId), idSchema.parse(ingredientId)),
  );
}
