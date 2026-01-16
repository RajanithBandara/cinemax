import google.generativeai as genai
import os
from dotenv import load_dotenv


load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    print("❌ Error: API Key is missing in .env file!")
else:
    print("✅ API Key Loaded Successfully")


try:
    genai.configure(api_key=api_key)
    
    model = genai.GenerativeModel('gemini-flash-latest')
    print("✅ Gemini Model Configured Successfully")
except Exception as e:
    print(f"❌ Error Configuring Gemini: {e}")

def get_chat_response(message):
    try:
        print(f"📩 Sending message to AI: {message}") 
        response = model.generate_content(message)
        print("✅ Received response from AI")
        return response.text
    except Exception as e:
        
        print(f"❌ CRITICAL AI ERROR: {e}")
        return "Sorry, I am having trouble thinking right now."