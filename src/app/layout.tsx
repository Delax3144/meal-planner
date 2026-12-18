import type { Metadata, Viewport } from "next";
import { Noto_Sans } from "next/font/google";
import "./globals.css";

// Next.js скачивает шрифт при сборке и раздаёт его с нашего же сайта.
// Чтобы взять другой шрифт, замени Noto_Sans здесь, variable не трогай.
const notoSans = Noto_Sans({
  subsets: ["cyrillic", "latin"],
  variable: "--font-noto-sans",
});

export const metadata: Metadata = {
  title: "План питания",
  description: "План обедов и ужинов на неделю и список покупок",
};

export const viewport: Viewport = {
  viewportFit: "cover", // рисуем до самых краёв, а от выреза и полоски отступаем сами
  themeColor: "#faf7f1", // цвет строки браузера; совпадает с --color-background
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      // Плавная прокрутка нужна ссылкам на дни, а при смене страницы её отключает Next.js.
      data-scroll-behavior="smooth"
      className={`${notoSans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
