import { cn } from "@/lib/cn";

/** Вид «таблетки» для вкладок и ссылок-переключателей. */
export function pillClasses(active: boolean): string {
  return cn(
    "flex min-h-11 items-center justify-center rounded-full border text-small font-semibold transition-colors",
    active
      ? "border-primary bg-primary text-on-primary"
      : "border-border bg-surface text-primary hover:bg-primary-tint active:bg-primary-tint-pressed",
  );
}
