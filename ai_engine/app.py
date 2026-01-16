from flask import Flask, request, jsonify
from flask_cors import CORS
from apscheduler.schedulers.background import BackgroundScheduler
import atexit

# අපේ ෆයිල්ස් import කරගමු
from chatbot import get_chat_response
from recommender import get_movie_recommendations
from data_loader import fetch_data_and_save_json

app = Flask(__name__)
CORS(app)

# --- SCHEDULER SETUP (විනාඩි 5න් 5ට Run වෙන්න) ---
def start_scheduler():
    scheduler = BackgroundScheduler()
    # විනාඩි 5 (minutes=5) වරක් function එක run කරන්න
    scheduler.add_job(func=fetch_data_and_save_json, trigger="interval", minutes=5)
    scheduler.start()
    
    # App එක නවතිනකොට Scheduler එකත් නවත්වන්න
    atexit.register(lambda: scheduler.shutdown())

# Server එක පටන් ගන්නකොටම එක පාරක් Data Update කරන්න (නැත්නම් විනාඩි 5ක් බලන් ඉන්න වෙනවනේ)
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