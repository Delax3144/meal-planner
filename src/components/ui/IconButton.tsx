import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type IconButtonVariant = "soft" | "surface" | "ghost";

const VARIANTS: Record<IconButtonVariant, string> = {
  /** Обычная кнопка. */
  soft: "bg-secondary-soft text-secondary not-disabled:hover:bg-secondary-soft-hover not-disabled:hover:text-secondary-hover not-disabled:active:bg-secondary-soft-pressed not-disabled:active:text-secondary-pressed",
  /** Поверх фотографии: белый фон, чтобы значок было видно на любой картинке. */
  surface:
    "bg-surface text-secondary shadow-medium not-disabled:hover:bg-secondary-tint not-disabled:active:bg-secondary-soft",
  /** Незаметная: когда таких кнопок на экране много. */
  ghost:
    "text-secondary not-disabled:hover:bg-secondary-soft not-disabled:active:bg-secondary-soft-pressed",
};

/** Вид кнопки отдельно от тега: нужен и ссылкам-значкам, например «Назад». */
export function iconButtonClasses(variant: IconButtonVariant = "soft", className?: string) {
  return cn(
    "inline-flex size-11 shrink-0 items-center justify-center rounded-full transition disabled:bg-disabled disabled:text-disabled-text not-disabled:active:scale-95 [&_svg]:size-5",
    VARIANTS[variant],
    className,
  );
}

type IconButtonProps = Omit<ComponentProps<"button">, "children" | "aria-label"> & {
  /** Текста на кнопке нет, поэтому её назначение для скринридера задаёт label. */
  label: string;
  icon: ReactNode;
  variant?: IconButtonVariant;
};

export function IconButton({
  label,
  icon,
  variant,
  type = "button",
  className,
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={iconButtonClasses(variant, className)}
      {...props}
    >
      {icon}
    </button>
  );
}
