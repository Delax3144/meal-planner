# Промпт для картинок

Отправляй в том же чате, где ChatGPT сделал рецепты: он сам возьмёт блюдо из JSON.
К первому сообщению приложи `Table-for-Two.png`, чтобы он повторил стиль.
Готовый файл назови по `slug` и положи в `public/recipes/`, например `chicken-rice.png`.

```text
Now create an image for recipe number 1 from your JSON. Make only one image.

Match the style of the plate of pasta in the attached style guide: flat food illustration, clean shapes, soft simple shading, not a photo.
Square 1024x1024. One round white plate or bowl with a thin dark green rim, seen directly from above, centered, filling about 80% of the image, nothing cropped.
Background: one solid colour #F5E7CF.
Show the finished dish with its main ingredients clearly visible.
No text, no logos, no hands, no cutlery, no napkins.

After the image, write the slug of this recipe.
```

Для следующих рецептов меняй только номер:

```text
Same style, size and background. Now recipe number 2. After the image, write its slug.
```
