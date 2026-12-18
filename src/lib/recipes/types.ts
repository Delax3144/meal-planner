// Те же значения, что в enum из prisma/schema.prisma. Записаны отдельно,
// чтобы логика и компоненты в браузере не зависели от Prisma.
export type Category = "SOUP" | "MAIN";

export type Protein = "CHICKEN" | "PORK" | "BEEF" | "FISH" | "VEGETARIAN" | "MIXED";

export const PROTEIN_LABELS: Record<Protein, string> = {
  CHICKEN: "Курица",
  PORK: "Свинина",
  BEEF: "Говядина",
  FISH: "Рыба",
  VEGETARIAN: "Без мяса",
  MIXED: "Разное мясо",
};

/** То, от чего можно отказаться в настройках. */
export const EXCLUDABLE_PROTEINS = ["CHICKEN", "PORK", "BEEF", "FISH"] as const;

/** Варианты «не дольше N минут» в настройках. */
export const COOK_TIME_LIMITS = [30, 40, 60] as const;
