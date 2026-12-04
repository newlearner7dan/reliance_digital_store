from app.models import InventorySummary, Product


_PRODUCTS = [
    Product(id=101, name="4K Smart Television", category="Televisions", price=42999, stock_quantity=12),
    Product(id=102, name="Wireless Headphones", category="Audio", price=2499, stock_quantity=4),
    Product(id=103, name="Front Load Washing Machine", category="Appliances", price=31990, stock_quantity=0),
    Product(id=104, name="Android Smartphone", category="Mobiles", price=18999, stock_quantity=25),
]


def _matches_search(product: Product, search: str | None) -> bool:
    if search is None:
        return True
    term = search.strip().casefold()
    return term in product.name.casefold()


def list_products(search: str | None = None) -> list[Product]:
    return [
        product
        for product in _PRODUCTS
        if product.active and _matches_search(product, search)
    ]


def get_product(product_id: int) -> Product | None:
    return next((product for product in _PRODUCTS if product.id == product_id), None)


def update_product_stock(product_id: int, stock_quantity: int) -> Product | None:
    product = get_product(product_id)
    if product is None:
        return None
    product.stock_quantity = stock_quantity
    return product


def list_low_stock_products(threshold: int = 5, search: str | None = None) -> list[Product]:
    return [
        product
        for product in _PRODUCTS
        if product.active
        and product.stock_quantity <= threshold
        and _matches_search(product, search)
    ]


def summarize_inventory(threshold: int = 5) -> InventorySummary:
    active_products = [product for product in _PRODUCTS if product.active]
    return InventorySummary(
        active_product_count=len(active_products),
        total_units_in_stock=sum(product.stock_quantity for product in active_products),
        low_stock_product_count=sum(
            product.stock_quantity <= threshold for product in active_products
        ),
        out_of_stock_product_count=sum(
            product.stock_quantity == 0 for product in active_products
        ),
        low_stock_threshold=threshold,
    )
