export interface Recipe {
  id: string;
  name: string;
  time: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  servings: number;
  ingredients: string[];
  image?: string; // Optional for now
}

export interface Recipe {
  id: string;
  name: string;
  time: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  servings: number;
  ingredients: string[];
  image?: string;
}

interface MealDBMeal {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
  [key: string]: string | null; // For dynamic ingredient keys
}

interface Ingredient {
  idIngredient: string;
  strIngredient: string;
  strDescription: string | null;
  strType: string | null;
}

let cachedIngredients: string[] | null = null;

async function getIngredients(): Promise<string[]> {
  if (cachedIngredients) return cachedIngredients;

  try {
    const response = await fetch('https://www.themealdb.com/api/json/v1/1/list.php?i=list');
    const data = await response.json();
    if (data.meals) {
      cachedIngredients = data.meals.map((i: Ingredient) => i.strIngredient);
      return cachedIngredients!;
    }
  } catch (error) {
    console.error('Failed to fetch ingredients:', error);
  }
  return [];
}

export async function searchRecipes(queryIngredients: string[]): Promise<Recipe[]> {
  if (queryIngredients.length === 0) {
    return [];
  }

  const rawQuery = queryIngredients[0].trim();
  const allIngredients = await getIngredients();
  const lowerQuery = rawQuery.toLowerCase();

  // Find all potential matches
  let potentialMatches: string[] = [];

  // 1. Exact match
  const exactMatch = allIngredients.find(i => i.toLowerCase() === lowerQuery);
  if (exactMatch) potentialMatches.push(exactMatch);

  // 2. Starts with (filter all that start with it)
  const startsWithMatches = allIngredients.filter(i => i.toLowerCase().startsWith(lowerQuery));
  potentialMatches = [...potentialMatches, ...startsWithMatches];

  // 3. Partial match (filter all that include it)
  const partialMatches = allIngredients.filter(i => i.toLowerCase().includes(lowerQuery));
  potentialMatches = [...potentialMatches, ...partialMatches];

  // Deduplicate and limit to top 5 to avoid too many requests
  potentialMatches = Array.from(new Set(potentialMatches)).slice(0, 5);

  // If no matches found in ingredient list, try the raw query as a fallback
  if (potentialMatches.length === 0) {
    potentialMatches.push(rawQuery);
  }

  console.log(`Query: "${rawQuery}" -> Potential matches: ${JSON.stringify(potentialMatches)}`);

  // Try each match until we find recipes
  for (const searchIngredient of potentialMatches) {
    try {
      console.log(`Trying ingredient: "${searchIngredient}"`);
      const searchResponse = await fetch(
        `https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(searchIngredient)}`
      );

      if (!searchResponse.ok) continue;

      const searchData = await searchResponse.json();

      if (searchData.meals) {
        // Found recipes!
        const mealsToFetch = searchData.meals.slice(0, 10);

        const detailedRecipes = await Promise.all(
          mealsToFetch.map(async (meal: { idMeal: string }) => {
            const detailResponse = await fetch(
              `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${meal.idMeal}`
            );
            const detailData = await detailResponse.json();
            return detailData.meals?.[0];
          })
        );

        return detailedRecipes
          .filter((meal): meal is MealDBMeal => !!meal)
          .map((meal) => {
            const ingredients: string[] = [];
            for (let i = 1; i <= 20; i++) {
              const ingredient = meal[`strIngredient${i}`];
              const measure = meal[`strMeasure${i}`];

              if (ingredient && ingredient.trim()) {
                ingredients.push(`${measure ? measure.trim() + ' ' : ''}${ingredient.trim()}`);
              }
            }

            return {
              id: meal.idMeal,
              name: meal.strMeal,
              time: '30 mins',
              difficulty: 'Medium',
              servings: 4,
              ingredients: ingredients,
              image: meal.strMealThumb,
            };
          });
      }
    } catch (error) {
      console.error(`Error fetching for ${searchIngredient}:`, error);
    }
  }

  return [];
}
