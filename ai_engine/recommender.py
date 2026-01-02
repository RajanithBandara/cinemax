def get_movie_recommendations(movie_name):
    movie_name = movie_name.lower()
    
    recommendations = []

    if "avatar" in movie_name:
        recommendations = [
            {"title": "Dune 2", "genre": "Sci-Fi"},
            {"title": "Star Wars", "genre": "Sci-Fi"},
            {"title": "The Creator", "genre": "Sci-Fi"}
        ]
    elif "spiderman" in movie_name:
        recommendations = [
            {"title": "Avengers", "genre": "Action"},
            {"title": "Iron Man", "genre": "Action"},
            {"title": "Venom", "genre": "Action"}
        ]
    else:
        recommendations = [
            {"title": "Inception", "genre": "Sci-Fi"},
            {"title": "Interstellar", "genre": "Sci-Fi"},
            {"title": "Dark Knight", "genre": "Action"}
        ]
    
    return recommendations