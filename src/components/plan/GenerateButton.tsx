"use client";

import { RefreshCw } from "lucide-react";
import { useAction } from "@/components/useAction";
import { Button } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { generateWeekPlansAction } from "@/server/actions/plans";

type GenerateButtonProps = {
  weekStart: string;
  /** true, если варианты уже есть и их нужно заменить новыми. */
  hasVariants?: boolean;
};

export function GenerateButton({ weekStart, hasVariants = false }: GenerateButtonProps) {
  const { run, isPending, error } = useAction();
  const label = hasVariants ? "Другие варианты" : "Составить план";

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <Button
        fullWidth
        variant={hasVariants ? "secondary" : "primary"}
        icon={hasVariants ? <RefreshCw aria-hidden /> : undefined}
        disabled={isPending}
        onClick={() => run(() => generateWeekPlansAction(weekStart))}
      >
        {isPending ? "Составляем…" : label}
      </Button>
      <ErrorMessage>{error}</ErrorMessage>
    </div>
  );
}
