import google.generativeai as genai
import os
from dotenv import load_dotenv

# 1. API Key එක හරියට Load වෙනවද බලන්න Print එකක් දාමු
load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    print("❌ Error: API Key is missing in .env file!")
else:
    print("✅ API Key Loaded Successfully")

# 2. Gemini Configure කිරීම
try:
    genai.configure(api_key=api_key)
    # Model එක 1.5-flash ලෙස වෙනස් කළා (2.0 සමහර විට වැඩ නෑ)
    model = genai.GenerativeModel('gemini-flash-latest')
    print("✅ Gemini Model Configured Successfully")
except Exception as e:
    print(f"❌ Error Configuring Gemini: {e}")

def get_chat_response(message):
    try:
        print(f"📩 Sending message to AI: {message}") # යවන මැසේජ් එක print කරන්න
        response = model.generate_content(message)
        print("✅ Received response from AI")
        return response.text
    except Exception as e:
        # මොකක් හරි Error එකක් ආවොත් Terminal එකේ පෙන්නන්න
        print(f"❌ CRITICAL AI ERROR: {e}")
        return "Sorry, I am having trouble thinking right now."