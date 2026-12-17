"use client"; // так требует Next.js: ошибку ловит браузерная часть React

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

type ErrorPageProps = { error: unknown; retry: () => void };

export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <EmptyState
      title="Что-то пошло не так"
      text="Не получилось загрузить страницу. Проверь интернет и попробуй ещё раз."
    >
      <Button onClick={() => retry()}>Попробовать ещё раз</Button>
    </EmptyState>
  );
}
