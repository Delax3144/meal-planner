import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type CheckboxProps = Omit<ComponentProps<"input">, "type" | "children"> & {
  /** Подпись справа. Нажатие на неё тоже ставит галочку. */
  children: ReactNode;
};

export function Checkbox({ children, className, ...props }: CheckboxProps) {
  return (
    <label
      className={cn(
        "flex min-h-11 cursor-pointer items-center gap-3 py-2 text-body has-disabled:cursor-default has-disabled:text-disabled-text",
        className,
      )}
    >
      <span className="relative flex size-6 shrink-0">
        {/* Настоящий input: клавиатура, формы и скринридер работают сами. */}
        <input
          type="checkbox"
          className="peer size-6 cursor-[inherit] appearance-none rounded-sm border-[1.5px] border-checkbox-border bg-surface transition-[color,background-color,border-color,box-shadow] checked:border-primary checked:bg-primary enabled:hover:border-primary enabled:hover:ring-8 enabled:hover:ring-primary-tint enabled:hover:checked:bg-primary-hover enabled:active:border-primary-pressed enabled:active:ring-8 enabled:active:ring-primary-tint-pressed enabled:active:checked:bg-primary-pressed disabled:border-disabled-control disabled:bg-disabled disabled:checked:bg-disabled-control"
          {...props}
        />
        <Check
          aria-hidden
          strokeWidth={3}
          className="pointer-events-none absolute inset-0 m-auto size-4 text-on-primary opacity-0 peer-checked:opacity-100"
        />
      </span>
      {children}
    </label>
  );
}
