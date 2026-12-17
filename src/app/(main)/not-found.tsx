import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";

export default function NotFound() {
  return (
    <EmptyState title="Не нашли" text="Такого рецепта нет.">
      <Link
        href="/recipes"
        className="flex min-h-11 items-center font-semibold text-primary"
      >
        Открыть рецепты
      </Link>
    </EmptyState>
  );
}
