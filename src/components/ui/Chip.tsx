import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type ChipProps = ComponentProps<"span"> & {
  icon?: ReactNode;
};

export function Chip({ icon, className, children, ...props }: ChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-primary-soft px-3 py-1 text-caption whitespace-nowrap text-primary [&_svg]:size-4",
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </span>
  );
}
