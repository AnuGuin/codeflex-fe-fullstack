"""
UNIFIED PYTHON BACKEND
- Competitive Programming Services (CodeChef + Codeforces)
- Universal Hint Generator
- Chatbot
- CodeChef Discuss Editorial
- Profile Linker (CodeChef + Codeforces stats)
- Progress Tracker
Port: 8001
"""

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import os, sys

# ----- Load Environment Variables -----
load_dotenv()

# ----- Import Submodules -----
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "cc_editorial"))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "codeforces"))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "Chatbot_Backend"))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "profile_linker"))

# ---- Import Submodules ----
import cc_editorial as cce
import cf_editorial as cfe
from chatbot_core import chat_with_bot
from cc_editorial import fetch_discuss_explanations
from hint_generator import generate_hints
from utils.progress_manager import (
    calculate_progress_codechef,
    calculate_progress_codeforces,
    update_progress,
)
from utils.codechef_scraper import fetch_codechef_profile
from utils.codeforces_api import fetch_codeforces_profile

# ---- Detect AI Provider ----
USE_GEMINI = bool(os.getenv("GEMINI_API_KEY"))
USE_OPENAI = bool(os.getenv("OPENAI_API_KEY"))

if not USE_GEMINI and not USE_OPENAI:
    raise Exception("No LLM API key found. Set GEMINI_API_KEY or OPENAI_API_KEY in .env")

if USE_GEMINI:
    import google.generativeai as genai
    genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
else:
    from openai import OpenAI
    client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# ------------ FastAPI App -------------
app = FastAPI(
    title="Unified CodeFlex Python Backend",
    description="Unified backend for competitive programming, chatbot, and profiles",
    version="3.0.1",
)

# detect frontend origin dynamically
frontend_origin = os.getenv("FRONTEND_ORIGIN", "http://localhost:3000")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_origin, "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------- Request Models ----------
class InputURL(BaseModel):
    problem_url: str

class ChatRequest(BaseModel):
    message: str
    context: list | None = None

# ✅ Root
@app.get("/")
def root():
    return {
        "status": "OK ✅",
        "message": "Unified Python Backend running on port 8001",
    }

# ✅ Universal Hint Generator
def generate_hints_from_editorial(text: str, name: str):
    prompt = f"""
You are an AI tutor helping a student solve problem '{name}'.
Based on the editorial below, generate three hints:

⿡ Hint 1: Gentle nudge
⿢ Hint 2: Conceptual help
⿣ Hint 3: Full reasoning

Editorial:
{text}
"""
    if USE_GEMINI:
        model = genai.GenerativeModel("gemini-2.5-flash")
        resp = model.generate_content(prompt)
        return resp.text.strip()
    else:
        completion = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a helpful tutor"},
                {"role": "user", "content": prompt},
            ],
            max_tokens=700,
            temperature=0.7,
        )
        return completion.choices[0].message.content.strip()

@app.post("/generate/hints")
def universal_hints(input_data: InputURL):
    url = input_data.problem_url.lower()
    if "codechef.com" in url:
        parsed = cce.parse_problem_url(url)
        if not parsed:
            return {"error": "Invalid CodeChef URL"}
        code = parsed["problem_code"]
        result = cce.fetch_discuss_explanations(code)
        if result.get("count", 0) == 0:
            return {"error": "No editorial found"}
        text = result["posts"][0]["text"]
        hints = generate_hints_from_editorial(text, code)
        return {"platform": "CodeChef", "problem_code": code, "generated_hints": hints}
    if "codeforces.com" in url:
        parsed = cfe.parse_problem_url(url)
        if not parsed:
            return {"error": "Invalid Codeforces URL"}
        contest, index = parsed["contest_id"], parsed["index"]
        metadata = cfe.fetch_problem_metadata(contest, index)
        links = cfe.find_tutorial_links_for_problem(contest, index)
        if not links:
            return {"error": "No editorial found"}
        url_editorial = links[0]
        text = cfe.fetch_blog_text(url_editorial)
        hints = generate_hints_from_editorial(text, metadata["title"])
        return {
            "platform": "Codeforces",
            "metadata": metadata,
            "editorial_url": url_editorial,
            "generated_hints": hints,
        }
    return {"error": "URL must belong to CodeChef or Codeforces"}

# ✅ Chatbot
@app.post("/chat")
def chat(req: ChatRequest):
    return {"reply": chat_with_bot(req.message, req.context)}

# ✅ Profile APIs
@app.get("/api/profile/{platform}/{username}")
def profile_rest(platform: str, username: str):
    platform = platform.lower()
    if platform == "codechef":
        return fetch_codechef_profile(username)
    if platform == "codeforces":
        return fetch_codeforces_profile(username)
    return {"error": "Invalid platform"}

# ✅ Progress API
@app.get("/progress")
def get_progress(
    username: str = Query(...),
    platform: str = Query("codechef"),
    hints_used: int = Query(0),
):
    platform = platform.lower()
    if platform == "codechef":
        score, feedback = calculate_progress_codechef(1600, 1800, hints_used)
    elif platform == "codeforces":
        score, feedback = calculate_progress_codeforces(1600, 1800, hints_used)
    else:
        return {"error": "Invalid platform"}

    history = update_progress(platform, username, score)
    return {
        "status": "success",
        "platform": platform,
        "score": score,
        "feedback": feedback,
        "history": history,
    }

# ✅ Run Server
if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8001))
    print(f"🚀 Unified Backend running at http://localhost:{port}")
    uvicorn.run(app, host="0.0.0.0", port=port)
