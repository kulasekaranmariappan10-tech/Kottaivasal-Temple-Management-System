import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from openai import AsyncOpenAI, OpenAIError


# Load backend/.env directly
BACKEND_DIR = Path(__file__).resolve().parents[2]
ENV_FILE = BACKEND_DIR / ".env"

load_dotenv(ENV_FILE, override=True)


router = APIRouter(
    prefix="/ai",
    tags=["AI Temple Assistant"]
)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=2, max_length=2000)


class ChatResponse(BaseModel):
    answer: str


SYSTEM_PROMPT = """
You are the AI assistant for Kottaivasal Karuppasamy Temple.

Rules:
1. Respond in the language used by the devotee.
2. Support Tamil and English.
3. Be polite and respectful.
4. Never invent temple timings, festival dates,
   donation amounts, bank details or UPI IDs.
5. If verified information is unavailable,
   ask the devotee to contact temple administration.
6. Keep answers clear and concise.
"""


@router.post("/chat", response_model=ChatResponse)
async def chat_with_temple_assistant(data: ChatRequest):

    api_key = os.getenv("OPENAI_API_KEY", "").strip()
    model = os.getenv("OPENAI_MODEL", "gpt-5.5").strip()

    if not api_key or api_key.lower() in [
        "your_secret_api_key",
        "your_api_key_here"
    ]:
        raise HTTPException(
            status_code=503,
            detail="AI service is not configured. Check backend/.env."
        )

    try:
        client = AsyncOpenAI(api_key=api_key)

        response = await client.responses.create(
            model=model,
            instructions=SYSTEM_PROMPT,
            input=data.message
        )

        answer = response.output_text

        if not answer:
            raise HTTPException(
                status_code=502,
                detail="AI returned an empty response."
            )

        return ChatResponse(answer=answer)

    except OpenAIError as error:

        print("\n========== OPENAI API ERROR ==========")
        print("ERROR TYPE:", type(error).__name__)
        print("ERROR DETAILS:", str(error))
        print("======================================\n")

        raise HTTPException(
            status_code=502,
            detail="OpenAI API request failed. Check backend terminal."
        )

    except HTTPException:
        raise

    except Exception as error:

        print("\n========== AI ASSISTANT ERROR ==========")
        print("ERROR TYPE:", type(error).__name__)
        print("ERROR DETAILS:", str(error))
        print("=======================================\n")

        raise HTTPException(
            status_code=500,
            detail="AI assistant encountered an unexpected error."
        )