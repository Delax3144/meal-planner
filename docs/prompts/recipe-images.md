# Промпт для картинок

Отправляй в том же чате, где ChatGPT сделал рецепты: он сам возьмёт блюдо из JSON.
Готовый файл положи в `public/recipes/`. Имя файла — `slug` рецепта, например `mushroom-soup.png`.

Первое сообщение:

```text
New image style for all recipes: a realistic food photo. Forget the flat illustration style.

Create an image for recipe number 1 from batch-01.json. Make only one image.

Photo: the finished dish, home-cooked, served on a ceramic plate or in a bowl on a light wooden kitchen table. Softly blurred home kitchen in the background. Natural daylight from a window on the left. Camera at about 45 degrees. Appetizing, natural colours, real textures, slightly imperfect like real home food.
Show only ingredients that are in the recipe.
Square 1024x1024. The dish is centred and fills about 70% of the image, nothing important near the edges.
Keep the same table, light and camera angle in every image.
No text, no logos, no hands, no people.

After the image, write the slug of this recipe.
```

Для следующих меняй номер рецепта и файл:

```text
Same photo style, table, light and camera angle. Now recipe number 2 from batch-01.json. After the image, write its slug.
```
