import { describe, expect, it } from "vitest";
import { buildShoppingList, type DishForShopping } from "./buildShoppingList";

const carrot = { id: 1, name: "Морковь", unit: "PCS", isStaple: false } as const;
const rice = { id: 2, name: "Рис", unit: "G", isStaple: false } as const;
const salt = { id: 3, name: "Соль", unit: "G", isStaple: true } as const;

function dish(
  servings: number,
  recipeServings: number,
  ingredients: DishForShopping["recipe"]["ingredients"],
): DishForShopping {
  return { servings, recipe: { servings: recipeServings, ingredients } };
}

describe("buildShoppingList", () => {
  it("пересчитывает количество на порции из плана", () => {
    const more = buildShoppingList(
      [dish(6, 4, [{ quantity: 300, ingredient: rice }])],
      [],
    );
    expect(more[0].quantity).toBe(450);

    const less = buildShoppingList(
      [dish(2, 4, [{ quantity: 300, ingredient: rice }])],
      [],
    );
    expect(less[0].quantity).toBe(150);
  });

  it("складывает один ингредиент из разных блюд", () => {
    const list = buildShoppingList(
      [
        dish(4, 4, [{ quantity: 2, ingredient: carrot }]),
        dish(2, 2, [{ quantity: 1, ingredient: carrot }]),
      ],
      [],
    );
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ ingredientId: 1, quantity: 3 });
  });

  it("не включает базовые продукты", () => {
    const list = buildShoppingList(
      [dish(4, 4, [{ quantity: 8, ingredient: salt }])],
      [],
    );
    expect(list).toEqual([]);
  });

  it("округляет вверх только итог", () => {
    // 0,5 + 0,5 моркови — это 1, а не 2.
    const half = () => dish(2, 4, [{ quantity: 1, ingredient: carrot }]);
    expect(buildShoppingList([half()], [])[0].quantity).toBe(1);
    expect(buildShoppingList([half(), half()], [])[0].quantity).toBe(1);
  });

  it("не прибавляет лишнего из-за неточности дробей", () => {
    // 0.1 + 2.7 + 0.2 в JS даёт 3.0000000000000004.
    const list = buildShoppingList(
      [0.1, 2.7, 0.2].map((quantity) =>
        dish(1, 1, [{ quantity, ingredient: carrot }]),
      ),
      [],
    );
    expect(list[0].quantity).toBe(3);
  });

  it("отмечает купленное и сортирует по названию", () => {
    const list = buildShoppingList(
      [
        dish(4, 4, [
          { quantity: 300, ingredient: rice },
          { quantity: 2, ingredient: carrot },
        ]),
      ],
      [2],
    );
    expect(list.map((item) => [item.name, item.isBought])).toEqual([
      ["Морковь", false],
      ["Рис", true],
    ]);
  });
});
