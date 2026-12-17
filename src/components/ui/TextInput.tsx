import { Search } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type TextInputProps = Omit<ComponentProps<"input">, "aria-label"> & {
  /** Название поля для скринридера: placeholder его не заменяет. */
  label: string;
  searchIcon?: boolean;
};

export function TextInput({
  label,
  searchIcon = false,
  type = "text",
  className,
  ...props
}: TextInputProps) {
  return (
    <div className={cn("relative", className)}>
      {searchIcon && (
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted"
        />
      )}
      <input
        type={type}
        aria-label={label}
        className={cn(
          "h-12 w-full rounded-md border border-input-border bg-surface pr-4 text-body text-text transition-colors placeholder:text-muted enabled:hover:border-input-border-hover focus:border-primary focus:outline-2 focus:outline-offset-0 focus:outline-primary disabled:border-border disabled:bg-disabled disabled:placeholder:text-disabled-text",
          searchIcon ? "pl-12" : "pl-4",
        )}
        {...props}
      />
    </div>
  );
}
