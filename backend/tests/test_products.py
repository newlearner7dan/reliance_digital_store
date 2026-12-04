from fastapi.testclient import TestClient
import pytest

from app.main import app
from app.services.product_service import get_product

client = TestClient(app)


@pytest.fixture(autouse=True)
def restore_catalogue_stock():
    original_stock = {product.id: product.stock_quantity for product in [
        get_product(101),
        get_product(102),
        get_product(103),
        get_product(104),
    ]}
    yield
    for product_id, stock_quantity in original_stock.items():
        product = get_product(product_id)
        product.stock_quantity = stock_quantity


def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_list_products():
    response = client.get("/api/products")
    assert response.status_code == 200
    assert len(response.json()) == 4


def test_search_products():
    response = client.get("/api/products?search=headphones")
    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["id"] == 102


def test_product_not_found():
    response = client.get("/api/products/999")
    assert response.status_code == 404


def test_get_product_by_id():
    response = client.get("/api/products/101")
    assert response.status_code == 200
    assert response.json() == {
        "id": 101,
        "name": "4K Smart Television",
        "category": "Televisions",
        "price": 42999.0,
        "stock_quantity": 12,
        "active": True,
    }


def test_low_stock_products():
    response = client.get("/api/products/low-stock")
    assert response.status_code == 200
    assert {item["id"] for item in response.json()} == {102, 103}


def test_low_stock_products_custom_threshold_includes_boundary():
    response = client.get("/api/products/low-stock?threshold=12")
    assert response.status_code == 200
    assert {item["id"] for item in response.json()} == {101, 102, 103}


def test_low_stock_products_search():
    response = client.get(
        "/api/products/low-stock",
        params={"threshold": 5, "search": "  HEADPHONES "},
    )
    assert response.status_code == 200
    assert [item["id"] for item in response.json()] == [102]


def test_low_stock_products_zero_threshold():
    response = client.get("/api/products/low-stock?threshold=0")
    assert response.status_code == 200
    assert [item["id"] for item in response.json()] == [103]


def test_low_stock_products_rejects_negative_threshold():
    response = client.get("/api/products/low-stock?threshold=-1")
    assert response.status_code == 422


def test_inventory_summary():
    response = client.get("/api/inventory/summary")
    assert response.status_code == 200
    assert response.json() == {
        "active_product_count": 4,
        "total_units_in_stock": 41,
        "low_stock_product_count": 2,
        "out_of_stock_product_count": 1,
        "low_stock_threshold": 5,
    }


def test_inventory_summary_custom_threshold():
    response = client.get("/api/inventory/summary?threshold=12")
    assert response.status_code == 200
    assert response.json()["low_stock_product_count"] == 3
    assert response.json()["low_stock_threshold"] == 12


def test_inventory_summary_rejects_negative_threshold():
    response = client.get("/api/inventory/summary?threshold=-1")
    assert response.status_code == 422


def test_update_product_stock():
    response = client.patch(
        "/api/products/101/stock",
        json={"stock_quantity": 30},
    )
    assert response.status_code == 200
    assert response.json()["id"] == 101
    assert response.json()["stock_quantity"] == 30


def test_update_product_stock_rejects_negative_quantity():
    response = client.patch(
        "/api/products/101/stock",
        json={"stock_quantity": -1},
    )
    assert response.status_code == 422


def test_update_product_stock_rejects_float_quantity():
    response = client.patch(
        "/api/products/101/stock",
        json={"stock_quantity": 2.5},
    )
    assert response.status_code == 422


def test_update_product_stock_unavailable_product():
    response = client.patch(
        "/api/products/999/stock",
        json={"stock_quantity": 10},
    )
    assert response.status_code == 404
    assert response.json() == {"detail": "Product not found"}
