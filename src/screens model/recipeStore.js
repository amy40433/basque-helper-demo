const BASES_KEY = 'bases'
const RECIPES_KEY = 'recipes'

export function getBases() {
  return JSON.parse(localStorage.getItem(BASES_KEY)) || []
}

export function saveBases(bases) {
  localStorage.setItem(BASES_KEY, JSON.stringify(bases))
}

export function getRecipes() {
  return JSON.parse(localStorage.getItem(RECIPES_KEY)) || []
}

export function saveRecipes(recipes) {
  localStorage.setItem(RECIPES_KEY, JSON.stringify(recipes))
}