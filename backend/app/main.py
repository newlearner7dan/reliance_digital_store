from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from app.models import (
    InventorySummary,
    Product,
    RagPipelineInfo,
    RagQueryRequest,
    RagQueryResponse,
    StockUpdate,
)
from app.services.rag_service import get_pipeline_info, query_catalogue
from app.services.product_service import (
    get_product,
    list_low_stock_products,
    list_products,
    summarize_inventory,
    update_product_stock,
)

app = FastAPI(title="Reliance Digital Store Operations API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.get("/api/rag/info", response_model=RagPipelineInfo)
def get_rag_pipeline_info():
    return get_pipeline_info()


@app.post("/api/rag/query", response_model=RagQueryResponse)
def query_rag_pipeline(request: RagQueryRequest):
    question = request.question.strip()
    if not question:
        raise HTTPException(status_code=422, detail="Question must not be blank")
    return query_catalogue(question, request.top_k)


@app.get("/api/products", response_model=list[Product])
def get_products(search: str | None = None):
    return list_products(search)


@app.get("/api/products/low-stock", response_model=list[Product])
def get_low_stock_products(threshold: int = Query(default=5, ge=0), search: str | None = None):
    return list_low_stock_products(threshold, search)


@app.get("/api/inventory/summary", response_model=InventorySummary)
def get_inventory_summary(threshold: int = Query(default=5, ge=0)):
    return summarize_inventory(threshold)


@app.patch("/api/products/{product_id}/stock", response_model=Product)
def update_product_stock_quantity(product_id: int, stock_update: StockUpdate):
    product = update_product_stock(product_id, stock_update.stock_quantity)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@app.get("/api/products/{product_id}", response_model=Product)
def get_product_by_id(product_id: int):
    product = get_product(product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return product
