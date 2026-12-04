from pydantic import BaseModel, Field


class Product(BaseModel):
    id: int
    name: str
    category: str
    price: float = Field(gt=0)
    stock_quantity: int = Field(ge=0)
    active: bool = True


class InventorySummary(BaseModel):
    active_product_count: int
    total_units_in_stock: int
    low_stock_product_count: int
    out_of_stock_product_count: int
    low_stock_threshold: int = Field(ge=0)


class StockUpdate(BaseModel):
    stock_quantity: int = Field(ge=0)


class RagQueryRequest(BaseModel):
    question: str = Field(min_length=1, max_length=1000)
    top_k: int = Field(default=3, ge=1, le=10)


class RagProductSource(BaseModel):
    product_id: int
    name: str
    category: str
    price: float
    stock_quantity: int
    similarity_score: float


class RagQueryResponse(BaseModel):
    answer: str
    sources: list[RagProductSource]


class RagPipelineInfo(BaseModel):
    vector_database: str
    collection_name: str
    storage_path: str
    embedding_model: str
    embedding_dimensions: int
    embedding_runtime: str
    data_source: str
    answer_generation: str
