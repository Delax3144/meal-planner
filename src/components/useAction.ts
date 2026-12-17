"use client";

import { useState, useTransition } from "react";
import type { ActionResult } from "@/server/actions/runAction";

/**
 * Запускает Server Action и следит за ним: isPending — ещё выполняется,
 * error — текст ошибки для пользователя. optimisticUpdate меняет экран сразу,
 * не дожидаясь ответа сервера.
 */
export function useAction() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(action: () => Promise<ActionResult>, optimisticUpdate?: () => void) {
    setError(null);
    startTransition(async () => {
      optimisticUpdate?.();
      try {
        const result = await action();
        if (!result.ok) setError(result.error);
      } catch {
        setError("Не получилось. Проверь интернет и попробуй ещё раз");
      }
    });
  }

  return { run, isPending, error };
}
