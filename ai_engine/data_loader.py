import json
import os
from pymongo import MongoClient
from dotenv import load_dotenv
from datetime import datetime
from bson import ObjectId  

load_dotenv()
mongo_uri = os.getenv("MONGO_URI")

JSON_FILE = "movies_cache.json"


def json_serial(obj):
    if isinstance(obj, datetime):
        return obj.isoformat()
    if isinstance(obj, ObjectId):
        return str(obj)  
    raise TypeError ("Type %s not serializable" % type(obj))

def fetch_data_and_save_json():
    try:
        # Database Connect
        client = MongoClient(mongo_uri)
        db = client["cinemas"]     
        collection = db["movies"]  

        
        movies = list(collection.find({}))

        
        with open(JSON_FILE, "w", encoding="utf-8") as f:
            json.dump(movies, f, indent=4, default=json_serial)
        
        print(f"🔄 Data updated from 'cinemas' DB: {len(movies)} movies saved.")
        
    except Exception as e:
        print(f"❌ Error updating JSON: {e}")

if __name__ == "__main__":
    fetch_data_and_save_json()