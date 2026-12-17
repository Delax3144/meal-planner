import { Suspense } from "react";
import { BottomNav } from "@/components/ui/BottomNav";

// (main) в скобках — route group: в адрес страницы это имя не попадает.
// Группа нужна, чтобы общее меню было на этих экранах, но не на витрине /ui.
export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex w-full max-w-[430px] flex-1 flex-col gap-4 p-4">
      <main className="flex flex-1 flex-col gap-4">{children}</main>
      {/* Suspense: адрес /recipes/5 при сборке неизвестен, меню ждёт его отдельно. */}
      <div className="sticky bottom-4 min-h-18">
        <Suspense>
          <BottomNav className="shadow-medium" />
        </Suspense>
      </div>
    </div>
  );
}
