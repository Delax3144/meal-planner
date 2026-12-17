"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { IconButton } from "./IconButton";

type StepperProps = {
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  className?: string;
};

export function Stepper({
  label,
  value,
  onValueChange,
  min = 1,
  max = 10,
  disabled = false,
  className,
}: StepperProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("inline-flex items-center gap-2", className)}
    >
      <IconButton
        label="Уменьшить"
        icon={<Minus aria-hidden />}
        disabled={disabled || value <= min}
        onClick={() => onValueChange(value - 1)}
      />
      {/* aria-live: скринридер прочитает новое число после нажатия. */}
      <span
        aria-live="polite"
        className={cn("min-w-10 text-center text-h2", disabled && "text-disabled-text")}
      >
        {value}
      </span>
      <IconButton
        label="Увеличить"
        icon={<Plus aria-hidden />}
        disabled={disabled || value >= max}
        onClick={() => onValueChange(value + 1)}
      />
    </div>
  );
}
