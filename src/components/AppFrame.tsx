import type { ReactNode } from "react";

/** Колонка приложения: на телефоне во весь экран, на компьютере по центру. */
export function AppFrame({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-app flex-1 flex-col bg-background sm:shadow-high">
      {children}
    </div>
  );
}
