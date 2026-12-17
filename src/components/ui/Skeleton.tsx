import { cn } from "@/lib/cn";

/** Серый блок на месте содержимого, которое ещё загружается. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("animate-pulse rounded-lg bg-track", className)} />
  );
}
