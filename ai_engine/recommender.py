import json
import os

JSON_FILE = "movies_cache.json"

def load_movies_from_json():
    # JSON ෆයිල් එක තියෙනවද බලනවා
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

    # 1. දැන් Data ගන්නේ JSON එකෙන්
    all_movies = load_movies_from_json()
    user_movie_name = user_movie_name.lower()

    # 2. User ඉල්ලන Movie එක ලිස්ට් එකේ තියෙනවද බැලීම
    target_movie = next((m for m in all_movies if user_movie_name in m["title"].lower()), None)
    
    recommendations = []

    if target_movie:
        # 3. සමාන Genre තියෙන ෆිල්ම්ස් සෙවීම
        target_genre = target_movie.get("genre")
        
        # Python List Filter කිරීම (MongoDB Query වෙනුවට)
        similar_movies = [
            m for m in all_movies 
            if m["genre"] == target_genre and m["title"] != target_movie["title"]
        ]

        # මුල් 3 විතරක් ගන්නවා
        for movie in similar_movies[:3]:
            recommendations.append({
                "title": movie['title'],
                "genre": movie['genre']
            })
    else:
        # ෆිල්ම් එක නැත්නම් නිකන් ෆිල්ම්ස් 3ක්
        for movie in all_movies[:3]:
            recommendations.append({
                "title": movie['title'],
                "genre": "Suggested"
            })

    return recommendations