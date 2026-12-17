import { cn } from "@/lib/cn";

type ProgressBarProps = {
  label: string;
  value: number;
  max: number;
  className?: string;
};

export function ProgressBar({ label, value, max, className }: ProgressBarProps) {
  // Пустой список (max = 0) не должен привести к делению на ноль.
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-track", className)}
    >
      {/* Ширина зависит от данных, поэтому задаём её через style, а не классом. */}
      <div
        className="h-full rounded-full bg-primary transition-[width]"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
