import { describe, expect, it } from "vitest";
import { classifyRecipe } from "./classifyRecipe";

function classify(title: string, ...names: string[]) {
  return classifyRecipe({ title, ingredients: names.map((name) => ({ name })) });
}

describe("classifyRecipe", () => {
  it.each([
    ["CHICKEN", ["Куриное бедро", "Картофель"]],
    ["PORK", ["Бекон", "Рис"]],
    ["BEEF", ["Говяжий фарш"]],
    ["FISH", ["Тунец консервированный"]],
    ["VEGETARIAN", ["Картофель", "Овощной бульон", "Яйцо"]],
    ["MIXED", ["Куриное филе", "Бекон"]],
  ])("%s", (protein, names) => {
    expect(classify("Блюдо", ...names).protein).toBe(protein);
  });

  it("куриный бульон важен, только если мяса в составе нет", () => {
    expect(classify("Блюдо", "Говядина", "Куриный бульон").protein).toBe("BEEF");
    expect(classify("Блюдо", "Морковь", "Куриный бульон").protein).toBe("CHICKEN");
  });

  it("узнаёт суп по названию", () => {
    expect(classify("Морковный суп-пюре", "Морковь").category).toBe("SOUP");
    expect(classify("Борщ", "Свёкла").category).toBe("SOUP");
    expect(classify("Овощи в духовке", "Морковь").category).toBe("MAIN");
  });
});
