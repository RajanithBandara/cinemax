from flask import Flask, request, jsonify
from flask_cors import CORS
from apscheduler.schedulers.background import BackgroundScheduler
import atexit


from chatbot import get_chat_response
from recommender import get_movie_recommendations
from data_loader import fetch_data_and_save_json

app = Flask(__name__)
CORS(app)


def start_scheduler():
    scheduler = BackgroundScheduler()
    
    scheduler.add_job(func=fetch_data_and_save_json, trigger="interval", minutes=5)
    scheduler.start()
    
    
    atexit.register(lambda: scheduler.shutdown())


fetch_data_and_save_json()
start_scheduler()

# --- ROUTES ---
@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.json
    reply = get_chat_response(data.get('message'))
    return jsonify({"reply": reply})

@app.route('/api/recommend', methods=['POST'])
def recommend():
    data = request.json
    movies = get_movie_recommendations(data.get('movie'))
    return jsonify({"recommendations": movies})

if __name__ == '__main__':
    app.run(port=5000, debug=True)