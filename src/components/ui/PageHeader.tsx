import type { ReactNode } from "react";
import { StickyTitle } from "./StickyTitle";

type PageHeaderProps = {
  title: string;
  /** Строка под заголовком, например даты недели и число людей. */
  meta?: { icon: ReactNode; text: string }[];
  illustration?: ReactNode;
  /** Куда ведёт «Назад» в строке, которая появляется при прокрутке. */
  backHref?: "/recipes";
};

export function PageHeader({ title, meta, illustration, backHref }: PageHeaderProps) {
  return (
    <StickyTitle title={title} backHref={backHref}>
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-h1 text-balance">{title}</h1>
          {meta && meta.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-small text-muted">
              {meta.map(({ icon, text }) => (
                <li
                  key={text}
                  className="flex items-center gap-2 [&_svg]:size-4 [&_svg]:text-primary"
                >
                  {icon}
                  {text}
                </li>
              ))}
            </ul>
          )}
        </div>
        {illustration && <div className="shrink-0">{illustration}</div>}
      </header>
    </StickyTitle>
  );
}
