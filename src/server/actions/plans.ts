"use server";

import {
  choosePlan,
  generateWeekPlans,
  swapDish,
} from "@/server/services/plans";
import { runAction } from "./runAction";
import { idSchema, weekStartSchema } from "./schemas";

export async function generateWeekPlansAction(weekStart: string) {
  return runAction(() => generateWeekPlans(weekStartSchema.parse(weekStart)));
}

export async function choosePlanAction(planId: number) {
  return runAction(() => choosePlan(idSchema.parse(planId)));
}

export async function swapDishAction(plannedDishId: number) {
  return runAction(() => swapDish(idSchema.parse(plannedDishId)));
}
