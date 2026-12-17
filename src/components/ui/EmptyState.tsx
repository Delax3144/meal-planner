import type { ReactNode } from "react";
import { Card } from "./Card";

type EmptyStateProps = {
  title: string;
  text: string;
  /** Кнопка или ссылка: что делать дальше. */
  children?: ReactNode;
};

export function EmptyState({ title, text, children }: EmptyStateProps) {
  return (
    <Card className="flex flex-col items-center gap-3 py-8 text-center">
      <h2 className="text-h3">{title}</h2>
      <p className="text-body text-muted">{text}</p>
      {children}
    </Card>
  );
}
