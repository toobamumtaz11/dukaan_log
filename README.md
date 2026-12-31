# DukaanLog — Smart Shop Order & Ledger Automation

**DukaanLog** is an end-to-end, zero-login mobile MVP built for local retail shops and home bakeries. It converts unstructured customer order messages (in mixed English and Roman Urdu) into structured, human-verified database records—eliminating manual ledger errors and preventing AI hallucinations from corrupting business data.

---

## 🎥 Demo

> **[Watch the 1-Minute End-to-End Demo Video](#)** *(Replace `#` with your LinkedIn post or screen recording link)*

**What the workflow demonstrates:**
1. **Quick Capture:** Paste or type a messy WhatsApp order (e.g., *"Bushra here, 3 pound chocolate cake, price 3500 modal town deliver kr dein, payment cod"*).
2. **Structured AI Extraction:** FastAPI + Gemini LLM extracts items, quantities, unit prices, delivery address, and payment method into strict JSON.
3. **Human-in-the-Loop Verification:** Edit quantities, prices, addresses, or toggle **Paid / COD** with live total recalculation before committing to the database.
4. **Non-Order Guardrail:** Pasting casual greetings (e.g., *"Hello, hope you're doing well"*) triggers a `400 Bad Request` rejection instead of saving empty or hallucinated orders.
5. **Live Ledger:** View daily sales totals, pending COD counts, and filter saved orders (`All`, `COD`, `Paid`).

---

## 🏗️ System Architecture

```text
[React Native (Expo)]
       │
       ├── 1. POST /api/parse-order ──► [FastAPI + Gemini LLM + Pydantic]
       │                                      │ (Validates order & blocks spam)
       │ ◄── Returns Structured JSON ─────────┘
       │
       ├── 2. Human Verification Screen (Edit items, address, Paid/COD)
       │
       ├── 3. POST /api/verify-order ──► [SQLite Relational Database]
       │                                      ├── orders table
       │                                      └── order_items table (FK)
       │
       └── 4. GET /api/get_all_orders ──► [Daily Ledger & Sales Summary]
```

---

## 🛠️ Tech Stack

* **Mobile Frontend:** React Native (Expo, Plain JavaScript), React Navigation
* **Backend API:** Python, FastAPI, Uvicorn
* **AI & Validation:** Google GenAI SDK (`gemini-2.5-flash`), Pydantic (`BaseModel` structured JSON schemas)
* **Database:** SQLite (Relational schema with foreign key constraints)

---

## 🛡️ Engineering & AI Reliability Decisions

Instead of treating an LLM like a basic chatbot, DukaanLog enforces **four defense layers** to keep production data reliable:

1. **Strict Schema Enforcement (Pydantic):** Forces Gemini to return predictable JSON (`is_valid_order`, `customer_address`, `payment_method`, `items`, `total_amount`, `needs_review`) so malformed responses never crash the mobile UI.
2. **Non-Order & Spam Guardrail:** Both the prompt and backend check `is_valid_order` and `len(items) > 0`, returning an HTTP `400` error when users input greetings or non-order text.
3. **Human-in-the-Loop Firewall:** Parsing an order **never** writes to the database. Records are only inserted into SQLite after the shopkeeper reviews and explicitly taps **Confirm & Save Order**.
4. **Atomic Foreign-Key Transactions:** Parent `orders` and child `order_items` rows are committed inside a single database transaction block so partial writes never occur.

---

## 📂 Project Structure

```text
dukaanlog-ai/
├── backened/
│   ├── main.py                        # FastAPI routes (/parse-order, /verify-order, /get_all_orders)
│   ├── ai_prarser.py                  # Gemini LLM integration & Pydantic validation models
│   ├── database/
│   │   ├── database_connection.py     # SQLite connection helper
│   │   ├── schema.py                  # Table initialization (orders & order_items)
│   │   └── database.py                # CRUD queries & transaction logic
│   ├── .env                           # Environment variables (Git-ignored)
│   └── requirements.txt               # Python dependencies
│
├── mobile/
│   ├── src/                           # Screens (QuickCapture, VerifyOrder, Ledger) & API services
│   ├── assets/                        # App icons & custom DukaanLog splash screen
│   ├── App.js                         # Navigation & splash intro setup
│   └── package.json
│
└── README.md
```

---

## 🚀 Local Setup & Installation

### 1. Backend Setup (FastAPI + Gemini)
```bash
cd backened
python3 -m venv .venv
source .venv/bin/activate

pip install -r requirements.txt
```

Create a `.env` file inside `backened/`:
```env
GEMINI_API_KEY=your_google_ai_studio_api_key
```

Start the API server on your local network so your mobile device can reach it:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Mobile App Setup (React Native Expo)
Open a second terminal in the `mobile/` directory:
```bash
cd mobile
npm install
npx expo start
```
*(Update the backend base IP URL in your mobile API config to match your machine's local IPv4 address.)*

---

## 🗺️ Future Roadmap (v2)

* **Receipt & Handwritten Bill OCR:** Multimodal vision support to snap photos of paper bills alongside text pasting.
* **Shopkeeper Authentication & Multi-Tenant Support:** User accounts so multiple shops can manage isolated ledgers.
* **One-Tap Status Toggle & Rider Tracking:** Update `COD` orders to `Paid` directly from the Ledger screen.
* **Batch Multi-Order Extraction:** Parse multiple separate customer orders pasted in a single bulk WhatsApp forward.
