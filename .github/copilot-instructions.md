# Repository instructions

The application source is under `Reliance_Digital_Store_Operations_Project/reliance-digital-store-portal/`. Run commands from that project's `backend/` or `frontend/` directory unless an instruction says otherwise.

## Build and run

Backend (Python 3.11+):

```powershell
cd Reliance_Digital_Store_Operations_Project\reliance-digital-store-portal\backend
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

- API: `http://127.0.0.1:8000`
- Swagger/OpenAPI docs: `http://127.0.0.1:8000/docs`
- CORS is limited to `http://localhost:5173`.

Frontend:

```powershell
cd Reliance_Digital_Store_Operations_Project\reliance-digital-store-portal\frontend
npm install
npm run dev
```

Vite normally serves it at `http://localhost:5173`.

## Test and validation

Backend tests use pytest:

```powershell
cd Reliance_Digital_Store_Operations_Project\reliance-digital-store-portal\backend
python -m pytest
```

Run one test by node ID:

```powershell
python -m pytest tests/test_products.py::test_search_products
```

Run other individual tests with `tests/test_products.py::<function_name>`.

Frontend build check:

```powershell
cd Reliance_Digital_Store_Operations_Project\reliance-digital-store-portal\frontend
npm run build
```

There is currently no frontend test runner or lint script. Do not invent npm commands for tests or linting.

## Architecture

- `backend/app/main.py` owns the FastAPI application, CORS configuration, route definitions, request validation, and HTTP error mapping.
- `backend/app/models.py` defines the Pydantic `Product` response/request shape.
- `backend/app/services/product_service.py` contains the in-memory catalogue and all product filtering logic. There is no database or persistence layer.
- `backend/tests/test_products.py` exercises the API through `fastapi.testclient.TestClient`; it does not test service functions directly.
- `frontend/src/main.jsx` is the React entry point.
- `frontend/src/App.jsx` owns search state, loading/error state, and the product table.
- `frontend/src/api.js` is the HTTP boundary. It has the backend base URL and builds/decodes catalogue requests.

The React application calls `GET /api/products` and forwards the optional search term as `search`. The backend routes expose the full catalogue, one product, and low-stock products under `/api/products`.

## Key conventions

- Keep route definitions in `backend/app/main.py`, Pydantic data shapes in `backend/app/models.py`, and catalogue operations in `backend/app/services/product_service.py`.
- Preserve `app.*` absolute imports, as the backend is run with `backend/` as the working directory.
- Use Pydantic constraints already established by `Product`: positive prices and non-negative stock quantities.
- Catalogue helpers return `Product` objects and filter inactive products in catalogue and low-stock operations.
- Search is trimmed and case-insensitive; implement name matching consistently with `casefold()` when extending search behavior.
- Low-stock inventory is inclusive: a product is low stock when `stock_quantity <= threshold`. The API threshold defaults to 5 and must remain non-negative.
- Unknown product IDs should continue to return HTTP 404 with detail `"Product not found"`.
- API route paths and response field names use the existing snake_case inventory field `stock_quantity`.
- Frontend API calls belong in `frontend/src/api.js`, using `encodeURIComponent` for query parameters and checking `response.ok` before parsing JSON.
- React search/loading/error behavior in `App.jsx` must remain cancellation-safe against unmounted components.
