// src/utils/recommendationAlgo.ts


export interface Movie {
  id?: string;
  _id?: string;
  title: string;
  genre: string[]; 
  [key: string]: any; 
}

export function sortMoviesByPreference(movies: Movie[], userPreferences: string[]): Movie[] {
  const moviesWithScores = movies.map((movie) => {
    let score = 0;
    
    
    if (movie.genre && Array.isArray(movie.genre)) {
        userPreferences.forEach((pref) => {
            
            const hasMatch = movie.genre.some(g => 
                g.toLowerCase().includes(pref.toLowerCase())
            );
            
            if (hasMatch) {
                score += 10; 
            }
        });
    }

    
    return { ...movie, score };
  });

  
  moviesWithScores.sort((a, b) => b.score - a.score);

  return moviesWithScores;
}