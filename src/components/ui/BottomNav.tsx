"use client";

import { BookOpen, Calendar, Settings, ShoppingBasket } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const ITEMS = [
  { href: "/", label: "План", icon: Calendar },
  { href: "/shopping", label: "Покупки", icon: ShoppingBasket },
  { href: "/recipes", label: "Рецепты", icon: BookOpen },
  { href: "/settings", label: "Настройки", icon: Settings },
] as const;

function isActive(href: string, pathname: string): boolean {
  // С "/" начинается любой адрес, поэтому главную сравниваем целиком.
  if (href === "/") return pathname === "/";
  // Страница одного рецепта /recipes/5 тоже относится к «Рецептам».
  return pathname === href || pathname.startsWith(`${href}/`);
}

type BottomNavProps = {
  /** Показать другой раздел активным. Нужно витрине /ui, на экранах не передаём. */
  activePath?: string;
  className?: string;
};

export function BottomNav({ activePath, className }: BottomNavProps) {
  const pathname = usePathname();
  const currentPath = activePath ?? pathname;

  return (
    <nav
      aria-label="Основное меню"
      className={cn(
        "grid grid-cols-4 rounded-lg border border-border bg-surface p-2 shadow-low",
        className,
      )}
    >
      {ITEMS.map(({ href, label, icon: Icon }) => {
        const active = isActive(href, currentPath);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex min-h-14 flex-col items-center justify-center gap-1 rounded-md text-caption",
              active ? "text-primary" : "text-muted hover:text-primary",
            )}
          >
            <span
              className={cn(
                "flex h-8 w-12 items-center justify-center rounded-full transition-colors",
                active
                  ? "bg-primary-soft"
                  : "group-hover:bg-primary-tint group-active:bg-primary-tint-pressed",
              )}
            >
              <Icon aria-hidden className="size-5" />
            </span>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
