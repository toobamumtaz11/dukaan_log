import os
from typing import List
import dotenv
from pydantic import BaseModel
from google import genai
from google.genai import types

dotenv.load_dotenv()  # Loads GEMINI_API_KEY from .env into the environment

client = genai.Client() 

# Pydantic models for strict validation
class OrderItem(BaseModel):
    name: str
    qty: int
    unit_price: float

class ParsedOrder(BaseModel):
    customer_address: str
    payment_method: str
    items: List[OrderItem]
    total_amount: float
    needs_review: bool

# Prompt rules kept cleanly isolated here
SYSTEM_PROMPT = """
You are an order extraction assistant for a local retail shop.
Extract items, quantities, unit prices, delivery address, and payment method (COD or Paid).
Rules:
1. Understand mixed English and Roman Urdu shop messages (e.g., '2 cakes 1500 each aur 3 rusks').
2. If a price or address is missing or unclear, set needs_review = true and use 0 or 'Unknown'.
3. Calculate total_amount accurately from qty * unit_price.
"""

def extract_order_from_text(message_text: str) -> ParsedOrder:
    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=f"{SYSTEM_PROMPT}\n\nCustomer Message: {message_text}",
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=ParsedOrder,
            temperature=0.1,
        ),
    )
    return ParsedOrder.model_validate_json(response.text)
