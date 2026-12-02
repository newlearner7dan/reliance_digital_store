import React, { useEffect, useState } from "react";
import {
  fetchProduct,
  fetchInventorySummary,
  fetchLowStockProducts,
  fetchProducts,
  LOW_STOCK_THRESHOLD,
} from "./api.js";

export default function App() {
  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailErrorMessage, setDetailErrorMessage] = useState("");
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [inventorySummary, setInventorySummary] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);
  const [lowStockThreshold, setLowStockThreshold] = useState(String(LOW_STOCK_THRESHOLD));
  const [errorMessage, setErrorMessage] = useState("");
  const [summaryErrorMessage, setSummaryErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSummaryLoading, setIsSummaryLoading] = useState(true);
  const parsedThreshold = Number(lowStockThreshold);
  const isThresholdValid =
    lowStockThreshold.trim() !== "" && Number.isInteger(parsedThreshold) && parsedThreshold >= 0;
  const productThreshold = showLowStockOnly ? parsedThreshold : LOW_STOCK_THRESHOLD;
  const isProductThresholdValid = !showLowStockOnly || isThresholdValid;

  useEffect(() => {
    let isMounted = true;

    if (!isProductThresholdValid) {
      setProducts([]);
      setErrorMessage("");
      setIsLoading(false);
      return () => {
        isMounted = false;
      };
    }

    async function loadProducts() {
      try {
        setIsLoading(true);
        const result = showLowStockOnly
          ? await fetchLowStockProducts(searchTerm, productThreshold)
          : await fetchProducts(searchTerm);
        if (isMounted) {
          setProducts(result);
          setErrorMessage("");
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(error.message);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProducts();
    return () => {
      isMounted = false;
    };
  }, [searchTerm, showLowStockOnly, productThreshold, isProductThresholdValid]);

  useEffect(() => {
    let isMounted = true;

    if (!isThresholdValid) {
      setInventorySummary(null);
      setSummaryErrorMessage("");
      setIsSummaryLoading(false);
      return () => {
        isMounted = false;
      };
    }

    async function loadInventorySummary() {
      try {
        setIsSummaryLoading(true);
        setInventorySummary(null);
        const result = await fetchInventorySummary(parsedThreshold);
        if (isMounted) {
          setInventorySummary(result);
          setSummaryErrorMessage("");
        }
      } catch (error) {
        if (isMounted) {
          setSummaryErrorMessage(error.message);
        }
      } finally {
        if (isMounted) {
          setIsSummaryLoading(false);
        }
      }
    }

    loadInventorySummary();
    return () => {
      isMounted = false;
    };
  }, [isThresholdValid, parsedThreshold]);

  useEffect(() => {
    let isMounted = true;

    if (selectedProductId === null) {
      setSelectedProduct(null);
      setDetailErrorMessage("");
      setIsDetailLoading(false);
      return () => {
        isMounted = false;
      };
    }

    async function loadProductDetails() {
      try {
        setIsDetailLoading(true);
        setSelectedProduct(null);
        setDetailErrorMessage("");
        const result = await fetchProduct(selectedProductId);
        if (isMounted) {
          setSelectedProduct(result);
        }
      } catch (error) {
        if (isMounted) {
          setDetailErrorMessage(error.message);
        }
      } finally {
        if (isMounted) {
          setIsDetailLoading(false);
        }
      }
    }

    loadProductDetails();
    return () => {
      isMounted = false;
    };
  }, [selectedProductId]);

  return (
    <main style={{ fontFamily: "Arial, sans-serif", margin: "2rem auto", maxWidth: 900, padding: "0 1rem" }}>
      <h1>Reliance Digital – Store Operations</h1>
      <p>Product catalogue and inventory overview</p>

      <label htmlFor="product-search">Search products</label>
      <input
        id="product-search"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        placeholder="Search by product name"
        style={{ display: "block", margin: "0.5rem 0 1.5rem", padding: "0.6rem", width: "min(100%, 360px)" }}
      />

      <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
        <label htmlFor="low-stock-only">
          <input
            id="low-stock-only"
            type="checkbox"
            checked={showLowStockOnly}
            onChange={(event) => setShowLowStockOnly(event.target.checked)}
          />
          {" "}Show products needing replenishment
        </label>
        <div>
          <label htmlFor="low-stock-threshold">Stock threshold (inclusive)</label>
          <input
            id="low-stock-threshold"
            type="number"
            min="0"
            step="1"
            value={lowStockThreshold}
            aria-invalid={!isThresholdValid}
            onChange={(event) => setLowStockThreshold(event.target.value)}
            style={{ display: "block", marginTop: "0.25rem", padding: "0.5rem", width: "8rem" }}
          />
        </div>
      </div>
      {!isThresholdValid && (
        <p role="alert">Stock threshold must be a non-negative whole number.</p>
      )}

      <section aria-labelledby="inventory-summary-heading" style={{ marginBottom: "1.5rem" }}>
        <h2 id="inventory-summary-heading">Inventory summary</h2>
        {isSummaryLoading && <p>Loading inventory summary...</p>}
        {summaryErrorMessage && <p role="alert">{summaryErrorMessage}</p>}
        {!isSummaryLoading && !summaryErrorMessage && inventorySummary && (
          <>
            <dl
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                gap: "0.75rem",
                margin: 0,
              }}
            >
              <div>
                <dt>Active products</dt>
                <dd>{inventorySummary.active_product_count}</dd>
              </div>
              <div>
                <dt>Total units in stock</dt>
                <dd>{inventorySummary.total_units_in_stock}</dd>
              </div>
              <div>
                <dt>Low-stock products (≤ {inventorySummary.low_stock_threshold})</dt>
                <dd>{inventorySummary.low_stock_product_count}</dd>
              </div>
              <div>
                <dt>Out-of-stock products</dt>
                <dd>{inventorySummary.out_of_stock_product_count}</dd>
              </div>
            </dl>
            <p>Low-stock totals include out-of-stock products.</p>
          </>
        )}
      </section>

      {isLoading && <p>Loading products...</p>}
      {errorMessage && <p role="alert">{errorMessage}</p>}

      {selectedProductId !== null && (
        <section
          aria-labelledby="product-details-heading"
          aria-live="polite"
          style={{ border: "1px solid #ddd", marginBottom: "1.5rem", padding: "1rem" }}
        >
          <div style={{ alignItems: "center", display: "flex", justifyContent: "space-between" }}>
            <h2 id="product-details-heading">Product details</h2>
            <button type="button" onClick={() => setSelectedProductId(null)}>
              Close details
            </button>
          </div>
          {isDetailLoading && <p>Loading product details...</p>}
          {detailErrorMessage && <p role="alert">{detailErrorMessage}</p>}
          {selectedProduct && (
            <dl>
              <dt>Product ID</dt>
              <dd>{selectedProduct.id}</dd>
              <dt>Name</dt>
              <dd>{selectedProduct.name}</dd>
              <dt>Category</dt>
              <dd>{selectedProduct.category}</dd>
              <dt>Price (INR)</dt>
              <dd>{selectedProduct.price.toLocaleString("en-IN")}</dd>
              <dt>Stock quantity</dt>
              <dd>{selectedProduct.stock_quantity}</dd>
              <dt>Status</dt>
              <dd>{selectedProduct.active ? "Active" : "Inactive"}</dd>
            </dl>
          )}
        </section>
      )}

      {!isLoading && !errorMessage && isProductThresholdValid && (
        <table cellPadding="10" style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th align="left">Product</th>
              <th align="left">Category</th>
              <th align="right">Price (INR)</th>
              <th align="right">Available stock</th>
              <th align="left">Stock status</th>
              <th align="left">Details</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} style={{ borderTop: "1px solid #ddd" }}>
                <td>{product.name}</td>
                <td>{product.category}</td>
                <td align="right">{product.price.toLocaleString("en-IN")}</td>
                <td align="right">{product.stock_quantity}</td>
                <td>
                  {product.stock_quantity === 0
                    ? "Out of stock — replenish immediately"
                    : isThresholdValid && product.stock_quantity <= parsedThreshold
                      ? "Replenishment needed"
                      : "In stock"}
                </td>
                <td>
                  <button type="button" onClick={() => setSelectedProductId(product.id)}>
                    View details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {!isLoading && !errorMessage && isProductThresholdValid && products.length === 0 && (
        <p>{showLowStockOnly ? "No low-stock products found." : "No products found."}</p>
      )}
    </main>
  );
}
