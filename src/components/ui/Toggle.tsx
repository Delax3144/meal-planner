"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type ToggleProps = Omit<
  ComponentProps<"button">,
  "children" | "onClick" | "role" | "aria-checked" | "aria-label"
> & {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

export function Toggle({
  label,
  checked,
  onCheckedChange,
  className,
  ...props
}: ToggleProps) {
  return (
    // Кнопка 44×44, а сам переключатель внутри ниже: так в него легко попасть пальцем.
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex size-11 shrink-0 items-center rounded-full before:absolute before:inset-x-0 before:h-[26px] before:rounded-full before:transition-[background-color,box-shadow] enabled:hover:before:ring-4 enabled:hover:before:ring-primary-tint enabled:active:before:ring-4 enabled:active:before:ring-primary-tint-pressed",
        checked
          ? "before:bg-primary enabled:hover:before:bg-primary-hover enabled:active:before:bg-primary-pressed disabled:before:bg-disabled-control"
          : "before:bg-toggle-off enabled:hover:before:bg-toggle-off-hover enabled:active:before:bg-toggle-off-pressed disabled:before:bg-border",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "relative size-5 rounded-full bg-surface transition-transform",
          checked ? "translate-x-[21px]" : "translate-x-[3px]",
        )}
      />
    </button>
  );
}
