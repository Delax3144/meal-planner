import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type CardProps = ComponentProps<"div"> & {
  /** Включает реакцию на курсор и нажатие. Саму карточку при этом оборачивают в Link. */
  interactive?: boolean;
  /** Без внутренних отступов: фото внутри касается краёв карточки. */
  flush?: boolean;
};

export function Card({ interactive = false, flush = false, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-surface shadow-low",
        flush ? "overflow-hidden" : "p-4",
        interactive &&
          "transition hover:border-border-hover hover:shadow-medium active:border-primary active:bg-primary-tint",
        className,
      )}
      {...props}
    />
  );
}
