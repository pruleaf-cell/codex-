# Cupboard Chef

Cupboard Chef is a static, offline-capable recipe suggester built with plain HTML, CSS, and vanilla JavaScript. It runs fully client-side and stores your pantry and preferences in `localStorage`.

## Features
- Ingredient input and removable pantry list.
- Real-time preference controls (vegetarian, vegan, gluten-free, spice level, max time).
- Deterministic recipe scoring by overlap, preferences, and core ingredient penalties.
- Missing ingredient highlights and substitution suggestions.
- 25 starter recipes with UK-style measurements and clear methods.
- PWA basics: manifest, service worker caching app shell and local recipe data.
- Reset data button for clearing saved pantry and preferences.

## Usage
1. Open `docs/index.html` in a browser or serve `/docs` with any static file server.
2. Add ingredients you have.
3. Toggle preferences and set a time limit.
4. Browse ranked recipe suggestions.

## Editing recipes
Recipe content lives in `docs/recipes.js` in the `RECIPES` array.
Each recipe object includes:
- `name`, `time`, `difficulty`, `spice`, `tags`
- `ingredients` as `[ingredient, quantity]`
- `core` ingredients used for scoring penalties
- `subs` substitution map
- `steps` cooking method list

## Validation and CI
- Local validation script: `tools/validate.py`
- GitHub Actions workflow: `.github/workflows/ci.yml`
- Checks required docs files, script/style references, service worker registration, manifest link, recipe data presence, and disallowed `file://` links.
