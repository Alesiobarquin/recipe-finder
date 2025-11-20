'use client';

import { useState } from 'react';
import { searchRecipes, Recipe } from '@/utils/api';

import Image from 'next/image';

export default function Home() {
  const [query, setQuery] = useState('');
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setHasSearched(true);
    setRecipes([]);

    try {
      // Split by comma or space, filter empty strings
      const ingredients = query.split(/[\s,]+/).filter(i => i.trim().length > 0);
      const results = await searchRecipes(ingredients);
      setRecipes(results);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container">
      <h1 className="title">Recipe Finder</h1>
      <p className="subtitle">
        Enter ingredients you have (e.g., "chicken, beef, peas") and we'll find the perfect recipe for you.
      </p>

      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          className="search-input"
          placeholder="Enter ingredients..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" className="search-button" disabled={loading || !query.trim()}>
          {loading ? 'Searching...' : 'Find Recipes'}
        </button>
      </form>

      {loading && <div className="loading-spinner" />}

      {!loading && hasSearched && recipes.length === 0 && (
        <div className="empty-state">
          <p>No recipes found with those ingredients. Try different ones!</p>
        </div>
      )}

      <div className="recipes-grid">
        {recipes.map((recipe, index) => (
          <div key={recipe.id} className="recipe-card">
            {recipe.image && (
              <div className="recipe-image-container">
                <Image
                  src={recipe.image}
                  alt={recipe.name}
                  fill
                  className="recipe-image"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  priority={index === 0}
                />
              </div>
            )}
            <div className="recipe-header">
              <h2 className="recipe-name">{recipe.name}</h2>
              <span className={`recipe-difficulty difficulty-${recipe.difficulty}`}>
                {recipe.difficulty}
              </span>
            </div>

            <div className="recipe-meta">
              <div className="meta-item">
                <span>⏱️</span> {recipe.time}
              </div>
              <div className="meta-item">
                <span>👥</span> {recipe.servings} servings
              </div>
            </div>

            <div className="recipe-ingredients">
              <h3 className="ingredients-title">Ingredients</h3>
              <div className="ingredients-list">
                {recipe.ingredients.map((ingredient, index) => (
                  <span key={index} className="ingredient-tag">
                    {ingredient}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
