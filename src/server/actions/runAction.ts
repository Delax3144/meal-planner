import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { UserError } from "@/server/errors";

/** Ответ любого action: либо успех, либо текст ошибки для пользователя. */
export type ActionResult = { ok: true } | { ok: false; error: string };

/**
 * Общая обёртка для всех actions: выполняет работу, обновляет страницы
 * и превращает ожидаемые ошибки в понятный ответ.
 */
export async function runAction(
  work: () => Promise<unknown>,
): Promise<ActionResult> {
  try {
    await work();
  } catch (error) {
    if (error instanceof UserError) {
      return { ok: false, error: error.message };
    }
    if (error instanceof z.ZodError) {
      return { ok: false, error: "Неверные данные" };
    }
    if (isTransactionConflict(error)) {
      return { ok: false, error: "Данные только что изменились, попробуй ещё раз" };
    }
    throw error; // неожиданная ошибка: пусть попадёт в логи и на страницу ошибки
  }

  // Данные изменились: все страницы должны показать их заново.
  // План, рецепты и покупки связаны, поэтому обновляем сайт целиком.
  revalidatePath("/", "layout");
  return { ok: true };
}

/** База отменила транзакцию, потому что ей помешала другая. */
function isTransactionConflict(error: unknown): boolean {
  // Обычно Prisma сообщает об этом кодом P2034, но если конфликт обнаружился
  // в самом конце транзакции, приходит ошибка драйвера с таким текстом.
  return (
    (error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2034") ||
    (error instanceof Error && error.message === "TransactionWriteConflict")
  );
}
