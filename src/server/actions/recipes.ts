"use server";

import { z } from "zod";
import { setFavorite } from "@/server/services/recipes";
import { runAction } from "./runAction";
import { idSchema } from "./schemas";

// Передаём нужное состояние, а не «переключи»: двойное нажатие ничего не испортит.
export async function setFavoriteAction(recipeId: number, isFavorite: boolean) {
  return runAction(() =>
    setFavorite(idSchema.parse(recipeId), z.boolean().parse(isFavorite)),
  );
}
