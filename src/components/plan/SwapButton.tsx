"use client";

import { ArrowRightLeft } from "lucide-react";
import { useAction } from "@/components/useAction";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { IconButton } from "@/components/ui/IconButton";
import { swapDishAction } from "@/server/actions/plans";

type SwapButtonProps = { plannedDishId: number; title: string };

export function SwapButton({ plannedDishId, title }: SwapButtonProps) {
  const { run, isPending, error } = useAction();

  return (
    <div className="flex max-w-28 shrink-0 flex-col items-end gap-1 text-right">
      <IconButton
        variant="ghost"
        label={`Заменить «${title}»`}
        icon={<ArrowRightLeft aria-hidden className={isPending ? "animate-pulse" : ""} />}
        disabled={isPending}
        onClick={() => run(() => swapDishAction(plannedDishId))}
      />
      <ErrorMessage>{error}</ErrorMessage>
    </div>
  );
}
