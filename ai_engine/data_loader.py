import json
import os
from pymongo import MongoClient
from dotenv import load_dotenv
from datetime import datetime
from bson import ObjectId  # ObjectId import කරගන්න ඕන

load_dotenv()
mongo_uri = os.getenv("MONGO_URI")

JSON_FILE = "movies_cache.json"

# මේ function එකෙන් datetime සහ ObjectId දෙකම String බවට හරවනවා
def json_serial(obj):
    if isinstance(obj, datetime):
        return obj.isoformat()
    if isinstance(obj, ObjectId):
        return str(obj)  # ObjectId එක Text එකක් බවට පත් කිරීම
    raise TypeError ("Type %s not serializable" % type(obj))

def fetch_data_and_save_json():
    try:
        # Database Connect
        client = MongoClient(mongo_uri)
        db = client["cinemas"]     # ඔයාගේ Database නම
        collection = db["movies"]  # ඔයාගේ Collection නම

        # Data Fetch කිරීම (දැන් _id ආවත් අවුලක් නෑ, අපි උඩ function එකෙන් ඒක handle කරනවා)
        movies = list(collection.find({}))

        # JSON ෆයිල් එකට Save කිරීම
        with open(JSON_FILE, "w", encoding="utf-8") as f:
            json.dump(movies, f, indent=4, default=json_serial)
        
        print(f"🔄 Data updated from 'cinemas' DB: {len(movies)} movies saved.")
        
    except Exception as e:
        print(f"❌ Error updating JSON: {e}")

if __name__ == "__main__":
    fetch_data_and_save_json()