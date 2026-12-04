const API_BASE_URL = "http://127.0.0.1:8000";
export const LOW_STOCK_THRESHOLD = 5;

export async function fetchProducts(searchTerm = "") {
  const query = searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : "";
  const response = await fetch(`${API_BASE_URL}/api/products${query}`);
  if (!response.ok) {
    throw new Error("Unable to load products");
  }
  return response.json();
}

export async function fetchProduct(productId) {
  const response = await fetch(`${API_BASE_URL}/api/products/${encodeURIComponent(productId)}`);
  if (!response.ok) {
    throw new Error("Unable to load product details");
  }
  return response.json();
}

export async function fetchLowStockProducts(searchTerm = "", threshold = LOW_STOCK_THRESHOLD) {
  const query = new URLSearchParams({ threshold: String(threshold) });
  if (searchTerm) {
    query.set("search", searchTerm);
  }

  const response = await fetch(`${API_BASE_URL}/api/products/low-stock?${query}`);
  if (!response.ok) {
    throw new Error("Unable to load products");
  }
  return response.json();
}

export async function fetchInventorySummary(threshold = LOW_STOCK_THRESHOLD) {
  const query = new URLSearchParams({ threshold: String(threshold) });
  const response = await fetch(`${API_BASE_URL}/api/inventory/summary?${query}`);
  if (!response.ok) {
    throw new Error("Unable to load inventory summary");
  }
  return response.json();
}

export async function updateProductStock(productId, stockQuantity) {
  const response = await fetch(
    `${API_BASE_URL}/api/products/${encodeURIComponent(productId)}/stock`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock_quantity: stockQuantity }),
    },
  );
  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail || "Unable to update stock quantity");
  }
  return response.json();
}
