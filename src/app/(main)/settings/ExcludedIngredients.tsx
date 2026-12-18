"use client";

import { useOptimistic, useState } from "react";
import { useAction } from "@/components/useAction";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { TextInput } from "@/components/ui/TextInput";
import { Toggle } from "@/components/ui/Toggle";
import { normalizeName } from "@/lib/recipes/normalizeName";
import { toggleIngredientExcludedAction } from "@/server/actions/settings";

type Ingredient = { id: number; name: string; isExcluded: boolean };

export function ExcludedIngredients({ ingredients }: { ingredients: Ingredient[] }) {
  const [search, setSearch] = useState("");
  const [isListOpen, setIsListOpen] = useState(false);
  const { run, error } = useAction();
  const [shownIngredients, toggleShown] = useOptimistic(
    ingredients,
    (current, id: number) =>
      current.map((item) =>
        item.id === id ? { ...item, isExcluded: !item.isExcluded } : item,
      ),
  );

  const excludedCount = shownIngredients.filter((item) => item.isExcluded).length;
  const isSearching = search.trim() !== "";
  // Продуктов много, поэтому сначала показываем только исключённые.
  const visible = shownIngredients.filter((item) =>
    isSearching
      ? normalizeName(item.name).includes(normalizeName(search))
      : isListOpen || item.isExcluded,
  );

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-h3">Отдельные продукты</h2>
        {excludedCount > 0 && <Chip>Исключено {excludedCount}</Chip>}
      </div>
      <p className="text-small text-muted">
        Включи продукт, который не едите. Блюда с ним не попадут в новые планы.
      </p>
      <TextInput
        label="Найти продукт"
        placeholder="Найти продукт"
        searchIcon
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <ErrorMessage>{error}</ErrorMessage>
      {visible.length > 0 && (
        <ul className="divide-y divide-divider">
          {visible.map(({ id, name, isExcluded }) => (
            <li key={id} className="flex items-center justify-between gap-3 py-1">
              {name}
              <Toggle
                label={`Не едим: ${name}`}
                checked={isExcluded}
                onCheckedChange={() =>
                  run(
                    () => toggleIngredientExcludedAction(id),
                    () => toggleShown(id),
                  )
                }
              />
            </li>
          ))}
        </ul>
      )}
      {isSearching && visible.length === 0 && (
        <p className="text-body text-muted">Такого продукта нет</p>
      )}
      {!isSearching && (
        <Button variant="ghost" onClick={() => setIsListOpen(!isListOpen)}>
          {isListOpen ? "Свернуть список" : `Показать все продукты (${ingredients.length})`}
        </Button>
      )}
    </Card>
  );
}
