const STORAGE_KEY = 'cupboard-chef-state-v1';
const defaultState = {
  pantry: [],
  preferences: { vegetarian: false, vegan: false, glutenfree: false, spice: 'any', maxTime: 45 }
};

function normalise(text) { return text.trim().toLowerCase(); }
function loadState() {
  try { return { ...defaultState, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') }; }
  catch { return structuredClone(defaultState); }
}
let state = loadState();

const pantryList = document.getElementById('pantry-list');
const ingredientInput = document.getElementById('ingredient-input');
const recipeResults = document.getElementById('recipe-results');
const resultSummary = document.getElementById('result-summary');

function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

function hasIngredient(name) { return state.pantry.includes(normalise(name)); }

function scoreRecipe(recipe) {
  const required = recipe.ingredients.map(([name]) => normalise(name));
  const matched = required.filter(hasIngredient).length;
  const overlap = matched / required.length;
  let score = overlap * 60;

  const missing = [];
  const substitutions = [];
  required.forEach((ing) => {
    if (!hasIngredient(ing)) {
      missing.push(ing);
      if (recipe.subs[ing]) {
        const found = recipe.subs[ing].find((alt) => hasIngredient(alt));
        substitutions.push({ ingredient: ing, options: recipe.subs[ing], availableSubstitute: found || null });
      }
    }
  });

  let prefBonus = 0;
  const p = state.preferences;
  if (!p.vegetarian || recipe.tags.includes('vegetarian') || recipe.tags.includes('vegan')) prefBonus += 8;
  if (!p.vegan || recipe.tags.includes('vegan')) prefBonus += 8;
  if (!p.glutenfree || recipe.tags.includes('gluten-free')) prefBonus += 8;
  if (p.spice === 'any' || p.spice === recipe.spice) prefBonus += 6;
  if (recipe.time <= p.maxTime) prefBonus += 10;

  let corePenalty = 0;
  recipe.core.forEach((coreIng) => {
    const key = normalise(coreIng);
    if (!hasIngredient(key)) {
      const subOk = (recipe.subs[key] || []).some((alt) => hasIngredient(alt));
      corePenalty += subOk ? 5 : 12;
    }
  });

  score += prefBonus - corePenalty;
  return { recipe, score: Math.round(score), missing, substitutions };
}

function renderPantry() {
  pantryList.innerHTML = '';
  state.pantry.forEach((item) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = `${item} ×`;
    btn.setAttribute('aria-label', `Remove ${item}`);
    btn.addEventListener('click', () => {
      state.pantry = state.pantry.filter((x) => x !== item);
      saveState(); renderPantry(); renderRecipes();
    });
    li.appendChild(btn);
    pantryList.appendChild(li);
  });
}

function recipeCard(item) {
  const { recipe, score, missing, substitutions } = item;
  return `<article class="recipe-card" tabindex="0">
    <h3>${recipe.name} <small>(score ${score})</small></h3>
    <p class="meta">${recipe.time} min · ${recipe.difficulty} · Spice: ${recipe.spice}</p>
    <ul class="tags">${recipe.tags.map((t) => `<li>${t}</li>`).join('') || '<li>general</li>'}</ul>
    <h4>Ingredients</h4>
    <ul>${recipe.ingredients.map(([n,q]) => `<li>${n}: ${q}</li>`).join('')}</ul>
    <p><strong>Missing ingredients:</strong> ${missing.length ? missing.join(', ') : 'None'}</p>
    <p><strong>Swap ideas:</strong> ${substitutions.length ? substitutions.map((s) => `${s.ingredient} → ${s.options.join(' / ')}${s.availableSubstitute ? ` (you have ${s.availableSubstitute})` : ''}`).join('; ') : 'No swaps needed'}</p>
    <h4>Method</h4>
    <ol>${recipe.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
  </article>`;
}

function renderRecipes() {
  const ranked = RECIPES.map(scoreRecipe).sort((a, b) => b.score - a.score);
  resultSummary.textContent = `Showing ${ranked.length} recipes ranked for your pantry and preferences.`;
  recipeResults.innerHTML = ranked.map(recipeCard).join('');
}

function bindPreferences() {
  const ids = ['vegetarian','vegan','glutenfree'];
  ids.forEach((id) => {
    const el = document.getElementById(`pref-${id}`);
    el.checked = state.preferences[id];
    el.addEventListener('change', () => { state.preferences[id] = el.checked; saveState(); renderRecipes(); });
  });
  const spice = document.getElementById('pref-spice');
  spice.value = state.preferences.spice;
  spice.addEventListener('change', () => { state.preferences.spice = spice.value; saveState(); renderRecipes(); });

  const time = document.getElementById('pref-time');
  time.value = state.preferences.maxTime;
  time.addEventListener('input', () => { state.preferences.maxTime = Number(time.value) || 45; saveState(); renderRecipes(); });
}

document.getElementById('add-ingredient').addEventListener('click', () => {
  const item = normalise(ingredientInput.value);
  if (item && !state.pantry.includes(item)) {
    state.pantry.push(item);
    ingredientInput.value = '';
    saveState(); renderPantry(); renderRecipes();
  }
  ingredientInput.focus();
});
ingredientInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') document.getElementById('add-ingredient').click();
});

document.getElementById('reset-data').addEventListener('click', () => {
  state = structuredClone(defaultState);
  saveState(); bindPreferences(); renderPantry(); renderRecipes();
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js'));
}

bindPreferences();
renderPantry();
renderRecipes();
