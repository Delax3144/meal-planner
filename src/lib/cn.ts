// Склеивает классы и пропускает пустые значения:
// cn("p-4", isActive && "bg-primary") → "p-4" или "p-4 bg-primary".
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
