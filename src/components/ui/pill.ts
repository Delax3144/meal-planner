import { cn } from "@/lib/cn";

const ACTIVE = {
  primary: "border-primary bg-primary text-on-primary",
  /** Для исключений: «этого не едим». */
  exclude: "border-secondary bg-secondary text-on-primary",
};

/** Вид «таблетки» для фильтров, которые можно включить и выключить. */
export function pillClasses(active: boolean, tone: keyof typeof ACTIVE = "primary"): string {
  return cn(
    "flex min-h-11 shrink-0 items-center justify-center gap-1 rounded-full border text-small font-semibold whitespace-nowrap transition-colors [&_svg]:size-4",
    active
      ? ACTIVE[tone]
      : "border-border bg-surface text-primary hover:bg-primary-tint active:bg-primary-tint-pressed",
  );
}
