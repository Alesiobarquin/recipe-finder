// const fetch = require('node-fetch'); // Built-in in Node 18+

async function testMatching() {
  try {
    console.log('Fetching ingredients...');
    const response = await fetch('https://www.themealdb.com/api/json/v1/1/list.php?i=list');
    const data = await response.json();
    
    if (!data.meals) {
      console.log('No ingredients found');
      return;
    }

    const allIngredients = data.meals.map(i => i.strIngredient);
    console.log(`Loaded ${allIngredients.length} ingredients`);

    const queries = ['pasta', 'chicken', 'bread', 'CHICKEN'];

    for (const rawQuery of queries) {
      const lowerQuery = rawQuery.toLowerCase();
      let match = null;
      let matchType = 'none';

      // 1. Exact match
      const exactMatch = allIngredients.find(i => i.toLowerCase() === lowerQuery);
      
      if (exactMatch) {
        match = exactMatch;
        matchType = 'exact';
      } else {
        // 2. Starts with
        const startsWithMatch = allIngredients.find(i => i.toLowerCase().startsWith(lowerQuery));
        // 3. Includes
        const partialMatch = allIngredients.find(i => i.toLowerCase().includes(lowerQuery));
        
        if (startsWithMatch) {
          match = startsWithMatch;
          matchType = 'startsWith';
        } else if (partialMatch) {
          match = partialMatch;
          matchType = 'includes';
        }
      }

      console.log(`Query: "${rawQuery}" -> Match: "${match}" (Type: ${matchType})`);
    }

  } catch (error) {
    console.error('Error:', error);
  }
}

testMatching();
