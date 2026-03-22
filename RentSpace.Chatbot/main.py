"""
RentSpace Chatbot Backend
FastAPI server with Google Gemini AI integration.
"""

import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import google.generativeai as genai


# ── Load environment variables ───────────────────────────────────────────────
load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY or GEMINI_API_KEY == "your_api_key_here":
    print("⚠️  WARNING: Set your GEMINI_API_KEY in the .env file!")


# ── Load knowledge base ─────────────────────────────────────────────────────
KNOWLEDGE_BASE_PATH = Path(__file__).parent / "knowledge_base.txt"

def load_knowledge_base() -> str:
    """Read the knowledge base file and return its content as a string."""
    try:
        return KNOWLEDGE_BASE_PATH.read_text(encoding="utf-8")
    except FileNotFoundError:
        print("⚠️  knowledge_base.txt not found — running without system instructions.")
        return ""

knowledge_base = load_knowledge_base()


# ── Configure Gemini ─────────────────────────────────────────────────────────
genai.configure(api_key=GEMINI_API_KEY)

# Use a stable version for maximum reliability
model = genai.GenerativeModel(
    model_name="gemini-2.5-flash", 
    system_instruction=knowledge_base if knowledge_base else None,
)

# Start a single chat session to maintain conversation history
chat_session = model.start_chat(history=[])


# ── FastAPI app ──────────────────────────────────────────────────────────────
app = FastAPI(
    title="RentSpace Chatbot API",
    description="AI-powered chatbot for the RentSpace platform using Google Gemini.",
    version="1.0.0",
)

# Allow Angular dev server to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Request / Response models ────────────────────────────────────────────────
class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    message: str


# ── Endpoints ────────────────────────────────────────────────────────────────
@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Send a user message to the Gemini chatbot and return the AI response.
    """
    user_message = request.message.strip()
    if not user_message:
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    try:
        response = await chat_session.send_message_async(user_message)
        
        # Check if response was blocked by safety filters
        if not response.candidates or not response.candidates[0].content.parts:
            return ChatResponse(
                message="I'm sorry, I cannot answer that question based on current safety guidelines. How else can I help you today?"
            )
            
        return ChatResponse(message=response.text)

    except Exception as exc:
        import traceback
        print(f"❌ Gemini API error:\n{traceback.format_exc()}")
        raise HTTPException(
            status_code=500,
            detail="Sorry, I'm having trouble processing your request. Please try again later.",
        )


@app.get("/health")
async def health_check():
    """Simple health-check endpoint."""
    return {"status": "ok", "service": "RentSpace Chatbot"}
