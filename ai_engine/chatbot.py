import google.generativeai as genai
import os
import json
from dotenv import load_dotenv

# 1. Setup
load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")

genai.configure(api_key=api_key)
model = genai.GenerativeModel('gemini-flash-latest')


def get_movie_context():
    json_file = "movies_cache.json"
    if os.path.exists(json_file):
        try:
            with open(json_file, "r", encoding="utf-8") as f:
                data = json.load(f)
            
                return json.dumps(data) 
        except Exception:
            return "No movie data available."
    return "No movie data available."

def get_chat_response(user_message):
    try:
        
        movie_data = get_movie_context()

       
        prompt = f"""
        You are a smart Cinema Assistant for a movie booking system.
        Here is the current movie database in JSON format:
        {movie_data}

        Instructions:
        1. Answer the user's question based ONLY on the movie data provided above.
        2. If the user asks about a movie NOT in the list, say "Sorry, that movie is not in our system currently."
        3. Keep answers short and friendly.

        User Question: {user_message}
        """

        print(f"📩 Sending to AI with Context...")
        response = model.generate_content(prompt)
        return response.text

    except Exception as e:
        print(f"❌ Error: {e}")
        return "I am having trouble accessing the movie database right now."