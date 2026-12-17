import { Clock } from "lucide-react";

type CookTimeProps = { minutes: number; isLeftover?: boolean };

/** Время готовки. Остатки готовить не нужно, их только разогреваем. */
export function CookTime({ minutes, isLeftover = false }: CookTimeProps) {
  return (
    <span className="inline-flex items-center gap-1 text-small text-muted">
      <Clock aria-hidden className="size-4 shrink-0" />
      {isLeftover ? "Разогреть" : `${minutes} мин`}
    </span>
  );
}
