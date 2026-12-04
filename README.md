# Reliance Digital – Store Operations Portal

A small starter repository for the Reliance Digital case study. It provides a product catalogue and inventory view that can be extended by a development team using an AI coding assistant.

## Technology stack
- Backend: Python 3.11+, FastAPI
- Frontend: React 18, Vite, JavaScript
- Tests: pytest

## Repository layout
```text
reliance-digital-store-portal/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── models.py
│   │   └── services/
│   │       ├── product_service.py
│   │       └── rag_service.py
│   ├── tests/
│   │   └── test_products.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
└── README.md
```

## Run the backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
API: http://127.0.0.1:8000  
API docs: http://127.0.0.1:8000/docs

## Run the frontend
In a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite (normally http://localhost:5173).

## Run backend tests
```bash
cd backend
pytest
```

## Current functionality
- List products
- View a product by ID
- Search products by name
- Identify products needing replenishment, including out-of-stock items
- View detailed information for individual products
- View active product count, total units in stock, low-stock count (default threshold 5), and out-of-stock count

## Retrieval-augmented product search

The backend exposes a read-only RAG query over active products in the current
in-memory catalogue. It refreshes the vector collection from live catalogue
values before every query, so stock changes are reflected without a separate
reindex step.

- Vector database: ChromaDB persistent local store, collection `product_catalogue`.
- Default storage directory: `backend/data/chroma` (override with
  `RAG_VECTOR_DB_PATH`).
- Embeddings: `sentence-transformers/all-MiniLM-L6-v2` (384 dimensions), computed
  locally through Chroma's default ONNX embedding function. The model files may
  be downloaded on the first query.
- Answer generation: grounded, extractive catalogue entries with source
  metadata. No external generative LLM or API key is configured.

Start the backend as above, then:

- `GET http://127.0.0.1:8000/api/rag/info` for vector store and model details.
- `POST http://127.0.0.1:8000/api/rag/query` with JSON such as
  `{"question":"Which products are out of stock?","top_k":3}`.
- Open `http://127.0.0.1:8000/docs` to try the endpoints interactively.

The query response contains a context-grounded `answer` and `sources` with
product IDs, categories, prices, stock quantities, and similarity scores.

## Case-study extension
The development team wants AI-assisted changes to follow consistent repository conventions, project-specific expectations, quality practices, and safe-change boundaries. Use this repository to inspect the existing application and establish a consistent approach before asking the coding assistant to implement a new feature.

Do not assume that every future project will use this technology stack. The practices you establish should be adaptable to other languages and frameworks.
