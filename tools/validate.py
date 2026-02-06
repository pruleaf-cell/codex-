#!/usr/bin/env python3
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]
docs = root / 'docs'
required = [
    docs / 'index.html', docs / 'styles.css', docs / 'app.js', docs / 'recipes.js',
    docs / 'sw.js', docs / 'manifest.webmanifest', docs / '.nojekyll'
]
errors = []
for file in required:
    if not file.exists():
        errors.append(f'Missing required file: {file.relative_to(root)}')

if not errors:
    index = (docs / 'index.html').read_text(encoding='utf-8')
    app = (docs / 'app.js').read_text(encoding='utf-8')
    recipes = (docs / 'recipes.js').read_text(encoding='utf-8')

    if 'href="styles.css"' not in index:
        errors.append('index.html must reference styles.css')
    if 'src="app.js"' not in index:
        errors.append('index.html must reference app.js')
    if 'manifest.webmanifest' not in index:
        errors.append('index.html must link manifest.webmanifest')
    if "serviceWorker.register('sw.js')" not in app and 'serviceWorker.register("sw.js")' not in app:
        errors.append('app.js must register sw.js')

    if 'const RECIPES' not in recipes:
        errors.append('recipes.js must define RECIPES array')
    else:
        recipe_names = re.findall(r"name\s*:\s*'[^']+'", recipes)
        if len(recipe_names) < 25:
            errors.append('recipes.js must include at least 25 recipes')

    for path in docs.rglob('*'):
        if path.is_file():
            text = path.read_text(encoding='utf-8', errors='ignore')
            if re.search(r'file://', text):
                errors.append(f'Absolute file:// link found in {path.relative_to(root)}')

if errors:
    print('Validation failed:')
    for err in errors:
        print(f' - {err}')
    sys.exit(1)

print('Validation passed.')
