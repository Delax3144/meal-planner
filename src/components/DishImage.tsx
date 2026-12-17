import { Utensils } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/cn";

type DishImageProps = {
  imageUrl: string | null;
  /** small — миниатюра в списке, large — на всю ширину страницы рецепта. */
  size?: "small" | "large";
};

/** Картинка блюда. Если её нет, показываем значок. */
export function DishImage({ imageUrl, size = "small" }: DishImageProps) {
  const isLarge = size === "large";
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden bg-dish text-secondary",
        isLarge ? "aspect-[16/10] w-full rounded-lg" : "size-16 rounded-md",
      )}
    >
      {imageUrl ? (
        // alt пустой: название блюда всегда написано рядом.
        <Image
          src={imageUrl}
          alt=""
          fill
          sizes={isLarge ? "430px" : "64px"}
          className="object-cover"
        />
      ) : (
        <Utensils aria-hidden className={isLarge ? "size-12" : "size-6"} />
      )}
    </div>
  );
}
