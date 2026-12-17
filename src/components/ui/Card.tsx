import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type CardProps = ComponentProps<"div"> & {
  /** Включает реакцию на курсор и нажатие. Саму карточку при этом оборачивают в Link. */
  interactive?: boolean;
};

export function Card({ interactive = false, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-surface p-4 shadow-low",
        interactive &&
          "transition hover:border-border-hover hover:shadow-medium active:border-primary active:bg-primary-tint",
        className,
      )}
      {...props}
    />
  );
}
