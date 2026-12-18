import { Utensils } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/cn";

type DishImageProps = {
  imageUrl: string | null;
  size?: DishImageSize;
  /** true для картинок, которые видно сразу: их грузим, не дожидаясь прокрутки. */
  eager?: boolean;
  className?: string;
};

type DishImageSize = "small" | "card" | "large";

// sizes подсказывает браузеру ширину картинки на экране, чтобы он скачал подходящую.
const SIZES: Record<DishImageSize, { box: string; icon: string; sizes: string }> = {
  /** Миниатюра в списке. */
  small: { box: "size-16 rounded-md", icon: "size-6", sizes: "64px" },
  /** Карточка в сетке. Скругление задаёт сама карточка. */
  card: { box: "aspect-square w-full", icon: "size-10", sizes: "(min-width: 480px) 220px, 50vw" },
  /** Во всю ширину страницы рецепта. */
  large: { box: "aspect-[4/3] w-full", icon: "size-12", sizes: "(min-width: 480px) 480px, 100vw" },
};

/** Картинка блюда. Если её нет, показываем значок. */
export function DishImage({ imageUrl, size = "small", eager = false, className }: DishImageProps) {
  const { box, icon, sizes } = SIZES[size];
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden bg-dish text-secondary",
        box,
        className,
      )}
    >
      {imageUrl ? (
        // alt пустой: название блюда всегда написано рядом.
        <Image
          src={imageUrl}
          alt=""
          fill
          sizes={sizes}
          loading={eager || size === "large" ? "eager" : "lazy"}
          className="object-cover"
        />
      ) : (
        <Utensils aria-hidden className={icon} />
      )}
    </div>
  );
}
