"use client";

import { ChevronDown, CircleCheck, ShoppingBasket } from "lucide-react";
import { useOptimistic } from "react";
import { useAction } from "@/components/useAction";
import { Card } from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Checkbox";
import { Chip } from "@/components/ui/Chip";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { cn } from "@/lib/cn";
import { formatQuantity } from "@/lib/format";
import type { ShoppingItem } from "@/lib/shopping/buildShoppingList";
import { togglePurchaseAction } from "@/server/actions/shopping";

type ShoppingListProps = { planId: number; items: ShoppingItem[] };

export function ShoppingList({ planId, items }: ShoppingListProps) {
  const { run, error } = useAction();
  // Галочка ставится сразу, а сервер сохраняет её следом. Если сохранить
  // не получилось, React сам вернёт список к тому, что пришло в items.
  const [shownItems, toggleShown] = useOptimistic(
    items,
    (current, ingredientId: number) =>
      current.map((item) =>
        item.ingredientId === ingredientId
          ? { ...item, isBought: !item.isBought }
          : item,
      ),
  );

  function toggle(ingredientId: number) {
    run(
      () => togglePurchaseAction(planId, ingredientId),
      () => toggleShown(ingredientId),
    );
  }

  const toBuy = shownItems.filter((item) => !item.isBought);
  const bought = shownItems.filter((item) => item.isBought);

  return (
    <>
      <div className="flex items-center gap-3">
        <ProgressBar label="Куплено" value={bought.length} max={shownItems.length} />
        <Chip>
          {bought.length} из {shownItems.length}
        </Chip>
      </div>
      <ErrorMessage>{error}</ErrorMessage>

      <Card>
        <h2 className="flex items-center gap-2 text-h3">
          <ShoppingBasket aria-hidden className="size-6 text-secondary" />
          Нужно купить
        </h2>
        {toBuy.length > 0 ? (
          <ItemList items={toBuy} onToggle={toggle} />
        ) : (
          <p className="mt-2 text-body text-muted">Всё куплено!</p>
        )}
      </Card>

      {bought.length > 0 && (
        <Card>
          {/* details — встроенный в HTML сворачиваемый блок, свой код для него не нужен. */}
          <details open className="group">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-h3 [&::-webkit-details-marker]:hidden">
              <CircleCheck aria-hidden className="size-6 text-primary" />
              Куплено
              <ChevronDown
                aria-hidden
                className="ml-auto size-5 text-primary transition-transform group-open:rotate-180"
              />
            </summary>
            <ItemList items={bought} onToggle={toggle} />
          </details>
        </Card>
      )}
    </>
  );
}

type ItemListProps = {
  items: ShoppingItem[];
  onToggle: (ingredientId: number) => void;
};

function ItemList({ items, onToggle }: ItemListProps) {
  return (
    <ul className="divide-y divide-divider">
      {items.map(({ ingredientId, name, quantity, unit, isBought }) => (
        <li key={ingredientId}>
          <Checkbox checked={isBought} onChange={() => onToggle(ingredientId)}>
            <span className={cn(isBought && "text-muted line-through")}>{name}</span>
            <span
              className={cn(
                "ml-auto shrink-0 font-semibold",
                isBought ? "text-muted" : "text-primary",
              )}
            >
              {formatQuantity(quantity, unit)}
            </span>
          </Checkbox>
        </li>
      ))}
    </ul>
  );
}
