import { cn } from "@/lib/cn";

// Вид переключателя «одно из нескольких»: все варианты на общей подложке.
// Отдельно от Segmented.tsx, потому что WeekSwitch собирает его из ссылок.

export const segmentedClasses =
  "grid auto-cols-fr grid-flow-col gap-1 rounded-full bg-track p-1";

export function segmentClasses(active: boolean): string {
  return cn(
    "flex min-h-11 items-center justify-center rounded-full px-2 text-small font-semibold transition",
    active
      ? "bg-surface text-primary shadow-low"
      : "text-primary hover:bg-primary-tint active:bg-primary-tint-pressed",
  );
}
