# from ai_prarser import extract_order_from_text, ParsedOrder
# from fastapi import FastAPI, HTTPException
# from pydantic import BaseModel

# from database.database import save_order, update_verified_order,get_all_orders
# from database.schema import initialize_database

# initialize_database()  # Ensure the database is initialized when the app starts

# app = FastAPI()


# class RawOrderRequest(BaseModel):
#     message_text: str


# class ExtractedOrderResponse(ParsedOrder):
#     order_id: int


# @app.post("/api/parse-order", response_model=ExtractedOrderResponse)
# async def parse_order(request: RawOrderRequest):
#     print("Received request:", request.message_text)  # Debugging statement to check the incoming request
#     try:
#         extracted_order = extract_order_from_text(request.message_text)
#         print("Extracted order:", extracted_order)  # Debugging statement to check the extracted orderss
#     except Exception as e:
#         raise HTTPException(status_code=500, detail=f"AI parsing failed: {str(e)}")

#     # order_id = save_order(
#     #     customer_address=extracted_order.customer_address,
#     #     payment_method=extracted_order.payment_method,
#     #     total_amount=extracted_order.total_amount,
#     #     raw_input=request.message_text,
#     #     items=[
#     #         (item.name, item.qty, item.unit_price)
#     #         for item in extracted_order.items
#     #     ],
#     #     needs_review=extracted_order.needs_review,
#     # )
#     return ExtractedOrderResponse(**extracted_order.model_dump())


# @app.post("/api/verify-order/{order_id}", response_model=ExtractedOrderResponse)
# async def verify_order(order_id: int, order: ParsedOrder):
#     updated = update_verified_order(
#         order_id=order_id,
#         customer_address=order.customer_address,
#         payment_method=order.payment_method,
#         total_amount=order.total_amount,
#         items=[
#             (item.name, item.qty, item.unit_price)
#             for item in order.items
#         ],
#     )
#     if not updated:
#         raise HTTPException(status_code=404, detail="Order not found")
#     return ExtractedOrderResponse(
#         **order.model_dump(exclude={"needs_review"}),
#         needs_review=False,
#         order_id=order_id,
#     )


# @app.get('/api/get_all_orders')
# async def get_orders():
#     orders = get_all_orders()
#     print("Fetched orders:", orders)  # Debugging statement to check the fetched orders
#     return {"orders": orders}
#     # Implementation for fetching all orders
#     pass


from ai_prarser import extract_order_from_text, ParsedOrder
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from database.database import get_all_orders, save_verified_order
from database.schema import initialize_database

initialize_database()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class RawOrderRequest(BaseModel):
    message_text: str


class SaveVerifiedOrderRequest(ParsedOrder):
    raw_input: str | None = None


class ExtractedOrderResponse(ParsedOrder):
    order_id: int


# 1. Parse Only (Does NOT touch the database)
@app.post("/api/parse-order", response_model=ParsedOrder)
async def parse_order(request: RawOrderRequest):
    if not request.message_text.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    try:
        extracted_order = extract_order_from_text(request.message_text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI parsing failed: {str(e)}")

    # Block greetings or non-order messages before navigating
    if not getattr(extracted_order, "is_valid_order", True) or len(extracted_order.items) == 0:
        raise HTTPException(
            status_code=400,
            detail="No order items found. Please paste a valid customer order.",
        )

    return extracted_order


# 2. Save Only After Human Verification
@app.post("/api/verify-order", response_model=ExtractedOrderResponse)
async def verify_and_save_order(order: SaveVerifiedOrderRequest):
    order_id = save_verified_order(
        customer_address=order.customer_address,
        payment_method=order.payment_method,
        total_amount=order.total_amount,
        raw_input=order.raw_input or "",
        items=[
            (item.name, item.qty, item.unit_price)
            for item in order.items
        ],
    )
    return ExtractedOrderResponse(
        **order.model_dump(exclude={"needs_review", "raw_input"}),
        needs_review=False,
        order_id=order_id,
    )


# 3. Fetch All Verified Orders
@app.get("/api/get_all_orders")
async def get_orders():
    orders = get_all_orders()
    return {"orders": orders}
