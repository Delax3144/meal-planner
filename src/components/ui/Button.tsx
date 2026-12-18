import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "secondary" | "ghost";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-on-primary not-disabled:hover:bg-primary-hover not-disabled:active:bg-primary-pressed disabled:bg-disabled",
  secondary:
    "border-[1.5px] border-secondary bg-surface text-secondary not-disabled:hover:border-secondary-hover not-disabled:hover:bg-secondary-tint not-disabled:hover:text-secondary-hover not-disabled:active:border-secondary-pressed not-disabled:active:bg-secondary-soft-hover not-disabled:active:text-secondary-pressed disabled:border-border",
  ghost:
    "text-primary not-disabled:hover:bg-primary-tint not-disabled:hover:text-primary-hover not-disabled:active:bg-primary-tint-pressed not-disabled:active:text-primary-pressed",
};

type ButtonStyle = { variant?: ButtonVariant; fullWidth?: boolean; className?: string };

type ButtonProps = ComponentProps<"button"> & ButtonStyle & { icon?: ReactNode };

/** Вид кнопки отдельно от тега: им пользуются и ссылки, которые выглядят как кнопки. */
export function buttonClasses({
  variant = "primary",
  fullWidth = false,
  className,
}: ButtonStyle = {}): string {
  return cn(
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-6 text-body font-semibold transition-colors disabled:text-disabled-text [&_svg]:size-5 [&_svg]:shrink-0",
    VARIANTS[variant],
    fullWidth && "w-full",
    className,
  );
}

export function Button({
  variant,
  icon,
  fullWidth,
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, fullWidth, className })}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}
