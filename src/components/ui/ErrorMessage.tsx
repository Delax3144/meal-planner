/** Текст ошибки под кнопкой. role="alert": скринридер прочитает его сразу. */
export function ErrorMessage({ children }: { children: string | null }) {
  if (!children) return null;
  return (
    <p role="alert" className="text-small text-danger">
      {children}
    </p>
  );
}
