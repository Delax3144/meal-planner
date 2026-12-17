import { prisma } from "@/lib/prisma";
import {
  buildShoppingList,
  type ShoppingItem,
} from "@/lib/shopping/buildShoppingList";
import { UserError } from "@/server/errors";

/** Список покупок для плана. В базе не хранится, считается каждый раз заново. */
export async function getShoppingList(planId: number): Promise<ShoppingItem[]> {
  const plan = await prisma.weekPlan.findUnique({
    where: { id: planId },
    include: {
      purchases: true,
      dishes: {
        include: {
          recipe: { include: { ingredients: { include: { ingredient: true } } } },
        },
      },
    },
  });
  if (!plan) throw new UserError("План не найден");

  return buildShoppingList(
    plan.dishes,
    plan.purchases.map((mark) => mark.ingredientId),
  );
}

/** Ставит отметку «куплено» или снимает её. */
export async function togglePurchase(
  planId: number,
  ingredientId: number,
): Promise<void> {
  const list = await getShoppingList(planId);
  const item = list.find((entry) => entry.ingredientId === ingredientId);
  if (!item) throw new UserError("Этого продукта нет в списке покупок");

  const key = { weekPlanId: planId, ingredientId };
  if (item.isBought) {
    // deleteMany не падает, если отметку уже сняли с другого телефона.
    await prisma.purchaseMark.deleteMany({ where: key });
  } else {
    await prisma.purchaseMark.upsert({
      where: { weekPlanId_ingredientId: key },
      update: {},
      create: key,
    });
  }
}
