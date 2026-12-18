"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

type StickyTitleProps = {
  title: string;
  backHref?: "/recipes";
  /** Обычный большой заголовок. */
  children: ReactNode;
};

/** Когда большой заголовок уехал вверх, показывает вместо него узкую строку. */
export function StickyTitle({ title, backHref, children }: StickyTitleProps) {
  const headerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    // Браузер сам сообщает, когда заголовок появился на экране или ушёл с него.
    // Это дешевле, чем проверять положение при каждом движении прокрутки.
    const observer = new IntersectionObserver(([entry]) => {
      setIsVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* Высота 0, а -mb-4 убирает отступ родителя: строка не сдвигает страницу. */}
      <div className="sticky top-0 z-20 -mx-4 -mb-4 h-0">
        <div
          // inert: пока строка спрятана, клавиатура и скринридер её не видят.
          inert={!isVisible}
          className={cn(
            "flex min-h-14 items-center gap-1 border-b border-border bg-background px-4 pt-[env(safe-area-inset-top)] transition duration-200",
            isVisible ? "shadow-low" : "-translate-y-2 opacity-0",
          )}
        >
          {backHref && (
            <Link
              href={backHref}
              aria-label="Назад"
              className="-ml-3 flex size-11 shrink-0 items-center justify-center rounded-full text-primary hover:bg-primary-tint active:bg-primary-tint-pressed"
            >
              <ArrowLeft aria-hidden className="size-5" />
            </Link>
          )}
          <p aria-hidden className="truncate text-body font-semibold">
            {title}
          </p>
        </div>
      </div>
      <div ref={headerRef}>{children}</div>
    </>
  );
}
