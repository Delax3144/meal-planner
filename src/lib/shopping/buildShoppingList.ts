// Список покупок: складывает продукты всех блюд недели. Базу не использует.

type Unit = "G" | "ML" | "PCS";

/** Блюдо плана вместе с составом рецепта. */
export type DishForShopping = {
  /** Сколько порций готовим по плану. */
  servings: number;
  recipe: {
    /** Порции в оригинале: на них рассчитано количество в составе. */
    servings: number;
    ingredients: {
      quantity: number;
      ingredient: { id: number; name: string; unit: Unit; isStaple: boolean };
    }[];
  };
};

export type ShoppingItem = {
  ingredientId: number;
  name: string;
  unit: Unit;
  quantity: number;
  isBought: boolean;
};

export function buildShoppingList(
  dishes: DishForShopping[],
  boughtIngredientIds: number[],
): ShoppingItem[] {
  const bought = new Set(boughtIngredientIds);
  // Ключ — id ингредиента, чтобы морковь из разных блюд сложилась в одну строку.
  const items = new Map<number, ShoppingItem>();

  for (const dish of dishes) {
    // Рецепт на 4 порции, а готовим 6 — всего нужно в 1,5 раза больше.
    const scale = dish.servings / dish.recipe.servings;

    for (const { quantity, ingredient } of dish.recipe.ingredients) {
      if (ingredient.isStaple) continue; // соль и масло уже есть дома

      const item = items.get(ingredient.id);
      if (item) {
        item.quantity += quantity * scale;
      } else {
        items.set(ingredient.id, {
          ingredientId: ingredient.id,
          name: ingredient.name,
          unit: ingredient.unit,
          quantity: quantity * scale,
          isBought: bought.has(ingredient.id),
        });
      }
    }
  }

  // Округляем только итог: если округлять каждое блюдо, набежит лишнее.
  return [...items.values()]
    .map((item) => ({ ...item, quantity: roundUp(item.quantity) }))
    .sort((a, b) => a.name.localeCompare(b.name, "ru"));
}

/** Вверх до целого: половину луковицы в магазине не купить. */
function roundUp(value: number): number {
  // Дробные числа в JS неточные: 0.1 + 0.2 = 0.30000000000000004. Без toFixed
  // сумма вроде 3.0000000000000004 превратилась бы в 4.
  return Math.ceil(Number(value.toFixed(6)));
}
