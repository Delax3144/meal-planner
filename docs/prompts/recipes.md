# Промпт для рецептов

Включи в ChatGPT поиск в интернете. Замени `[PASTE INGREDIENT LIST]` на вывод
`npm run export:ingredients`. Проси по 5 рецептов: так проще проверять.

```text
You are helping me build a recipe database for a weekly meal planner for two people in Poland.

Find 5 popular, well-rated recipes using web search, then convert them to JSON.

Selection rules:
- Lunch or dinner main dishes and soups, everyday home cooking.
- Total time is 30-40 minutes. At most 1 of the 5 may take 60 minutes or longer.
- The ORIGINAL recipe must have an even number of servings (2, 4, 6 or 8). Do not rescale: if the number is odd, pick another recipe.
- All ingredients must be easy to buy in ordinary Polish supermarkets (Biedronka, Lidl). Use generic products, no brands.
- Vary the main protein and side dish across the 5 recipes.
- Use real recipe pages that you actually opened. Never invent a recipe or a URL. If you cannot open a page, do not use it.

JSON rules:
- Output one JSON array in a single code block, with no comments and no text inside it.
- Each object has exactly these fields: slug, title, cookTimeMinutes, servings, sourceUrl, ingredients, steps.
- slug: short English name, lowercase letters, digits and hyphens, unique, e.g. "chicken-rice".
- title: short natural name in Russian.
- cookTimeMinutes: integer, total time from start to serving, including preparation.
- servings: integer, exactly as on the original page.
- sourceUrl: the exact page you used.
- ingredients: array of {"name", "unit", "quantity"}. quantity is a number for ALL servings, not per person.
- unit is only "G", "ML" or "PCS". Convert spoons, cups, cloves and pinches to grams or millilitres. Never use 0: "to taste" salt is about 1 G per serving.
- Reuse names and units from my list below exactly. Add a new ingredient only if nothing on the list fits. Name it in Russian, in the singular where natural.
- List each ingredient once per recipe. Do not list water.
- steps: 3 to 10 short steps in Russian, written in your own words, not copied from the page. Address the reader informally ("Нарежь", "Обжарь"). Include times and temperatures.
- Every ingredient must be used in the steps, and every product in the steps must be in ingredients.

After the code block write, in Russian:
1. New ingredients that were not on my list.
2. For each recipe, what you converted or assumed.

My ingredient list (name — unit):
[PASTE INGREDIENT LIST]

Already used slugs, do not repeat these dishes: none yet
```

Для следующих пяти рецептов в том же чате:

```text
Find 5 more recipes with the same rules and the same JSON format. Do not repeat any dish or slug you already gave me. Reuse the new ingredient names from your previous answers.
```
