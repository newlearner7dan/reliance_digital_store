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
