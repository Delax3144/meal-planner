import { z } from "zod";

// Server Action — это обычный POST-запрос, его можно отправить и без нашего
// сайта. Типы TypeScript в работающем приложении не проверяются,
// поэтому входные данные проверяет zod.
export const idSchema = z.number().int().positive();
export const weekStartSchema = z.iso.date(); // строка вида "2026-12-21"
export const peopleCountSchema = z.number().int().min(1).max(10);
