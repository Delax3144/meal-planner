import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type IconButtonProps = Omit<ComponentProps<"button">, "children" | "aria-label"> & {
  /** Текста на кнопке нет, поэтому её назначение для скринридера задаёт label. */
  label: string;
  icon: ReactNode;
};

export function IconButton({
  label,
  icon,
  type = "button",
  className,
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary-soft text-secondary transition-colors enabled:hover:bg-secondary-soft-hover enabled:hover:text-secondary-hover enabled:active:bg-secondary-soft-pressed enabled:active:text-secondary-pressed disabled:bg-disabled disabled:text-disabled-text [&_svg]:size-5",
        className,
      )}
      {...props}
    >
      {icon}
    </button>
  );
}
