import json
import os

JSON_FILE = "movies_cache.json"

def load_movies_from_json():
    
    if not os.path.exists(JSON_FILE):
        print("⚠️ JSON file not found! Waiting for update...")
        return []
    
    try:
        with open(JSON_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception as e:
        print(f"❌ Error reading JSON: {e}")
        return []

def get_movie_recommendations(user_movie_name):
    if not user_movie_name:
        return []

    
    all_movies = load_movies_from_json()
    user_movie_name = user_movie_name.lower()

    
    target_movie = next((m for m in all_movies if user_movie_name in m["title"].lower()), None)
    
    recommendations = []

    if target_movie:
        
        target_genre = target_movie.get("genre")
        
        
        similar_movies = [
            m for m in all_movies 
            if m["genre"] == target_genre and m["title"] != target_movie["title"]
        ]

        
        for movie in similar_movies[:3]:
            recommendations.append({
                "title": movie['title'],
                "genre": movie['genre']
            })
    else:
        
        for movie in all_movies[:3]:
            recommendations.append({
                "title": movie['title'],
                "genre": "Suggested"
            })

    return recommendations