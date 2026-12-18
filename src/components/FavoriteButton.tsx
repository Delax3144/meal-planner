"use client";

import { Heart } from "lucide-react";
import { useOptimistic } from "react";
import { useAction } from "@/components/useAction";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { IconButton } from "@/components/ui/IconButton";
import { setFavoriteAction } from "@/server/actions/recipes";

type FavoriteButtonProps = { recipeId: number; title: string; isFavorite: boolean };

/** Сердечко поверх фотографии. Закрашивается сразу, сервер сохраняет следом. */
export function FavoriteButton({ recipeId, title, isFavorite }: FavoriteButtonProps) {
  const { run, error } = useAction();
  const [isShownFavorite, setShownFavorite] = useOptimistic(isFavorite);

  return (
    <div className="relative">
      <IconButton
        variant="surface"
        label={`В избранное: ${title}`}
        aria-pressed={isShownFavorite}
        icon={<Heart aria-hidden className={isShownFavorite ? "fill-current" : ""} />}
        onClick={() =>
          run(
            () => setFavoriteAction(recipeId, !isShownFavorite),
            () => setShownFavorite(!isShownFavorite),
          )
        }
      />
      {error && (
        <div className="absolute top-full right-0 z-10 mt-1 w-40 rounded-md bg-surface p-2 shadow-medium">
          <ErrorMessage>{error}</ErrorMessage>
        </div>
      )}
    </div>
  );
}
