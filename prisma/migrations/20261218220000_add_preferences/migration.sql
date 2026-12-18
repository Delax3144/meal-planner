CREATE TYPE "Category" AS ENUM ('SOUP', 'MAIN');
CREATE TYPE "Protein" AS ENUM ('CHICKEN', 'PORK', 'BEEF', 'FISH', 'VEGETARIAN', 'MIXED');

-- Рецепты в таблице уже есть, поэтому новым обязательным полям сначала даём
-- временное значение по умолчанию. Настоящие категории поставит
-- npm run import:recipes: он определяет их по названию и составу.
ALTER TABLE "Recipe"
  ADD COLUMN "category" "Category" NOT NULL DEFAULT 'MAIN',
  ADD COLUMN "protein" "Protein" NOT NULL DEFAULT 'MIXED',
  ADD COLUMN "isFavorite" BOOLEAN NOT NULL DEFAULT false;

-- Дальше категорию обязан указать тот, кто создаёт рецепт.
ALTER TABLE "Recipe"
  ALTER COLUMN "category" DROP DEFAULT,
  ALTER COLUMN "protein" DROP DEFAULT;

ALTER TABLE "Settings"
  ADD COLUMN "maxCookTimeMinutes" INTEGER,
  ADD COLUMN "excludedProteins" "Protein"[] DEFAULT ARRAY[]::"Protein"[];
