import Link from "next/link";
import { pillClasses } from "@/components/ui/pill";
import type { WeekChoice } from "@/lib/week";

const WEEKS = [
  { choice: "current", label: "Эта неделя" },
  { choice: "next", label: "Следующая" },
] as const;

type WeekSwitchProps = {
  path: "/plan" | "/shopping";
  selected: WeekChoice;
};

/** Выбранная неделя хранится в адресе, поэтому не теряется при обновлении страницы. */
export function WeekSwitch({ path, selected }: WeekSwitchProps) {
  return (
    <nav aria-label="Неделя" className="grid grid-cols-2 gap-2">
      {WEEKS.map(({ choice, label }) => (
        <Link
          key={choice}
          href={`${path}?week=${choice}`}
          aria-current={choice === selected ? "true" : undefined}
          className={pillClasses(choice === selected)}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
