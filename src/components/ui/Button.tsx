import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "secondary" | "ghost";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-on-primary enabled:hover:bg-primary-hover enabled:active:bg-primary-pressed disabled:bg-disabled",
  secondary:
    "border-[1.5px] border-secondary bg-surface text-secondary enabled:hover:border-secondary-hover enabled:hover:bg-secondary-tint enabled:hover:text-secondary-hover enabled:active:border-secondary-pressed enabled:active:bg-secondary-soft-hover enabled:active:text-secondary-pressed disabled:border-border",
  ghost:
    "text-primary enabled:hover:bg-primary-tint enabled:hover:text-primary-hover enabled:active:bg-primary-tint-pressed enabled:active:text-primary-pressed",
};

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  icon?: ReactNode;
  fullWidth?: boolean;
};

export function Button({
  variant = "primary",
  icon,
  fullWidth = false,
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-6 text-body font-semibold transition-colors disabled:text-disabled-text [&_svg]:size-5 [&_svg]:shrink-0",
        VARIANTS[variant],
        fullWidth && "w-full",
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}
