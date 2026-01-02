from flask import Flask, request, jsonify
from flask_cors import CORS
from chatbot import get_chat_response
from recommender import get_movie_recommendations

app = Flask(__name__)
CORS(app) # ඕනම කෙනෙක්ට connect වෙන්න දෙනවා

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
    # Node.js 4000 න් දුවන නිසා අපි මේක 5000 න් දුවමු
    app.run(port=5000, debug=True)