import { Suspense } from "react";
import { AppFrame } from "@/components/AppFrame";
import { BottomNav } from "@/components/ui/BottomNav";

// (main) в скобках — route group: в адрес страницы это имя не попадает.
// Группа нужна, чтобы общее меню было на этих экранах, но не на витрине /ui.
export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <AppFrame>
      <main className="flex flex-1 flex-col gap-4 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-8">
        {children}
      </main>
      {/* Suspense: адрес /recipes/5 при сборке неизвестен, меню ждёт его отдельно. */}
      <div className="sticky bottom-0 z-20 min-h-18 bg-surface">
        <Suspense>
          <BottomNav />
        </Suspense>
      </div>
    </AppFrame>
  );
}
