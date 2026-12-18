"use client";

import { segmentClasses, segmentedClasses } from "./segmentClasses";

type SegmentedProps<T> = {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onValueChange: (value: T) => void;
};

/** Переключатель, где всегда выбран ровно один вариант. */
export function Segmented<T extends string | number | null>({
  label,
  options,
  value,
  onValueChange,
}: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className={segmentedClasses}>
      {options.map((option) => (
        <button
          key={option.label}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onValueChange(option.value)}
          className={segmentClasses(option.value === value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
