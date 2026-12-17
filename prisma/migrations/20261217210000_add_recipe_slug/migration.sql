-- Поле обязательное, а рецепты в таблице уже есть. Поэтому в три шага:
-- 1. добавляем поле, которое пока может быть пустым;
ALTER TABLE "Recipe" ADD COLUMN "slug" TEXT;

-- 2. заполняем его временным значением из id (понятные имена поставит seed);
UPDATE "Recipe" SET "slug" = 'recipe-' || "id";

-- 3. запрещаем пустые и одинаковые значения.
ALTER TABLE "Recipe" ALTER COLUMN "slug" SET NOT NULL;
CREATE UNIQUE INDEX "Recipe_slug_key" ON "Recipe"("slug");
