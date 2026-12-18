import type { Unit } from "@/generated/prisma/client";
import { Checkbox } from "@/components/ui/Checkbox";
import { formatQuantity } from "@/lib/format";
import { scaleQuantity } from "@/lib/recipes/scaleServings";

export type RecipeIngredient = { id: number; name: string; unit: Unit; quantity: number };

type IngredientChecklistProps = {
  ingredients: RecipeIngredient[];
  fromServings: number;
  toServings: number;
};

/** Продукты с галочками. Галочки помогают при готовке и нигде не сохраняются. */
export function IngredientChecklist({
  ingredients,
  fromServings,
  toServings,
}: IngredientChecklistProps) {
  return (
    <ul className="divide-y divide-divider">
      {ingredients.map(({ id, name, unit, quantity }) => (
        <li key={id}>
          <Checkbox>
            {name}
            <span className="ml-auto shrink-0 font-semibold text-primary">
              {formatQuantity(scaleQuantity(quantity, unit, fromServings, toServings), unit)}
            </span>
          </Checkbox>
        </li>
      ))}
    </ul>
  );
}
