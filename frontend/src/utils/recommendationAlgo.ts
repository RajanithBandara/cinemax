// src/utils/recommendationAlgo.ts

export interface Movie {
  id?: string;
  _id?: string;
  title: string;
  genre: string[];
  releaseDate?: string;
  [key: string]: any;
}


const GENRE_MAP: Record<string, string[]> = {
  "science fiction": ["sci-fi", "science fiction", "futuristic", "space"],
  "sci-fi": ["sci-fi", "science fiction"],
  "action": ["action", "adventure", "fighting"],
  "romance": ["romance", "love", "romantic", "drama"], 
  "war": ["war", "combat", "military", "history"],
  "horror": ["horror", "thriller", "scary", "mystery"], 
  "comedy": ["comedy", "funny", "family"],
  "adventure": ["adventure", "action", "fantasy"],
};

export function sortMoviesByPreference(movies: Movie[], userPreferences: string[]): Movie[] {
  
  console.log("👤 User Preferences:", userPreferences);

  const moviesWithScores = movies.map((movie) => {
    let score = 0;
    
    if (movie.genre && Array.isArray(movie.genre)) {
        userPreferences.forEach((pref) => {
            const normalizedPref = pref.toLowerCase().trim();
            
            
            const possibleMatches = GENRE_MAP[normalizedPref] || [normalizedPref];

            
            const hasMatch = movie.genre.some(g => {
                const normalizedGenre = g.toLowerCase().trim();
                return possibleMatches.some(pm => normalizedGenre.includes(pm));
            });
            
            if (hasMatch) {
                score += 10;
                // console.log(`✅ Match: ${movie.title} (${normalizedPref})`);
            }
        });
    }

    return { ...movie, score };
  });

  
  moviesWithScores.sort((a, b) => {
      
      if ((b.score || 0) === (a.score || 0)) {
          return new Date(b.releaseDate || 0).getTime() - new Date(a.releaseDate || 0).getTime();
      }
      return (b.score || 0) - (a.score || 0);
  });

  return moviesWithScores;
}