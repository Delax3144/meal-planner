import { z } from "zod";
import { COOK_TIME_LIMITS, EXCLUDABLE_PROTEINS } from "@/lib/recipes/types";

// Server Action — это обычный POST-запрос, его можно отправить и без нашего
// сайта. Типы TypeScript в работающем приложении не проверяются,
// поэтому входные данные проверяет zod.
export const idSchema = z.number().int().positive();
export const weekStartSchema = z.iso.date(); // строка вида "2026-12-21"
export const maxCookTimeSchema = z.literal(COOK_TIME_LIMITS).nullable();
export const excludedProteinsSchema = z.array(z.enum(EXCLUDABLE_PROTEINS));
export const peopleCountSchema = z.number().int().min(1).max(10);
