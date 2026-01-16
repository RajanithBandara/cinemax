import json
import os
from pymongo import MongoClient
from dotenv import load_dotenv
from datetime import datetime  # datetime import කරගන්න ඕන

load_dotenv()
mongo_uri = os.getenv("MONGO_URI")

JSON_FILE = "movies_cache.json"

# මේ function එකෙන් datetime එක string එකක් බවට හරවනවා
def json_serial(obj):
    if isinstance(obj, datetime):
        return obj.isoformat()
    raise TypeError ("Type %s not serializable" % type(obj))

def fetch_data_and_save_json():
    try:
        client = MongoClient(mongo_uri)
        db = client["cinemas"]     # ඔයාගේ Database නම
        collection = db["movies"]  # ඔයාගේ Collection නම

        # Data ගන්නකොට _id එක අයින් කරනවා
        movies = list(collection.find({}, {"_id": 0}))

        # JSON ෆයිල් එකට දාද්දී default=json_serial කෑල්ල එකතු කරන්න ඕන
        with open(JSON_FILE, "w", encoding="utf-8") as f:
            json.dump(movies, f, indent=4, default=json_serial)
        
        print(f"🔄 Data updated from 'cinemas' DB: {len(movies)} movies saved.")
        
    except Exception as e:
        print(f"❌ Error updating JSON: {e}")

if __name__ == "__main__":
    fetch_data_and_save_json()