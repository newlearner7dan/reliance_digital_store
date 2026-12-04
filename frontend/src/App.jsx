import React, { useEffect, useState } from "react";
import {
  fetchProduct,
  fetchInventorySummary,
  fetchLowStockProducts,
  fetchProducts,
  LOW_STOCK_THRESHOLD,
  updateProductStock,
} from "./api.js";
import "./App.css";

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
  const [stockQuantityDraft, setStockQuantityDraft] = useState("");
  const [stockUpdateErrorMessage, setStockUpdateErrorMessage] = useState("");
  const [stockUpdateSuccessMessage, setStockUpdateSuccessMessage] = useState("");
  const [isStockUpdating, setIsStockUpdating] = useState(false);
  const [refreshVersion, setRefreshVersion] = useState(0);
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
  }, [searchTerm, showLowStockOnly, productThreshold, isProductThresholdValid, refreshVersion]);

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
  }, [isThresholdValid, parsedThreshold, refreshVersion]);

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
          setStockQuantityDraft(String(result.stock_quantity));
          setStockUpdateErrorMessage("");
          setStockUpdateSuccessMessage("");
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

  async function handleStockUpdate(event) {
    event.preventDefault();
    const stockQuantity = Number(stockQuantityDraft);
    const isStockQuantityValid =
      stockQuantityDraft.trim() !== "" &&
      Number.isInteger(stockQuantity) &&
      stockQuantity >= 0;

    setStockUpdateSuccessMessage("");
    if (!isStockQuantityValid) {
      setStockUpdateErrorMessage("Stock quantity must be a non-negative whole number.");
      return;
    }

    try {
      setIsStockUpdating(true);
      setStockUpdateErrorMessage("");
      const updatedProduct = await updateProductStock(selectedProductId, stockQuantity);
      setSelectedProduct(updatedProduct);
      setStockQuantityDraft(String(updatedProduct.stock_quantity));
      setStockUpdateSuccessMessage("Stock quantity updated successfully.");
      setRefreshVersion((currentVersion) => currentVersion + 1);
    } catch (error) {
      setStockUpdateErrorMessage(error.message);
    } finally {
      setIsStockUpdating(false);
    }
  }

  return (
    <div className="app-shell" id="dashboard">
      <header className="topbar">
        <a className="brand" href="#dashboard" aria-label="Reliance Digital Store Operations home">
          <span className="brand-mark" aria-hidden="true">R</span>
          <span className="brand-copy">
            <strong>Reliance Digital</strong>
            <span>STORE OPERATIONS</span>
          </span>
        </a>
        <div className="topbar-meta">
          <span className="store-badge"><span className="status-dot" /> STORE 01</span>
          <span className="topbar-divider" />
          <div className="user-chip">
            <span className="user-avatar" aria-hidden="true">SO</span>
            <span><strong>Store team</strong><small>Inventory workspace</small></span>
          </div>
        </div>
      </header>

      <main className="dashboard">
        <section className="welcome-row" aria-labelledby="page-title">
          <div>
            <p className="eyebrow">INVENTORY OVERVIEW</p>
            <h1 id="page-title">Stock, at a glance.</h1>
            <p className="welcome-copy">A clear view of availability, replenishment, and product details.</p>
          </div>
          <div className="welcome-note">
            <span className="welcome-note-icon" aria-hidden="true">↗</span>
            <span><strong>Keep every shelf ready</strong><small>Review stock and update quantities in one place.</small></span>
          </div>
        </section>

        <section className="metrics-grid" aria-label="Inventory summary">
          <article className="metric-card">
            <div className="metric-topline"><span>ACTIVE PRODUCTS</span><span className="metric-icon metric-icon-blue" aria-hidden="true">▦</span></div>
            <strong className="metric-value">{isSummaryLoading ? "—" : inventorySummary?.active_product_count ?? "—"}</strong>
            <span className="metric-caption">Products available in catalogue</span>
          </article>
          <article className="metric-card">
            <div className="metric-topline"><span>TOTAL UNITS</span><span className="metric-icon metric-icon-violet" aria-hidden="true">▤</span></div>
            <strong className="metric-value">{isSummaryLoading ? "—" : inventorySummary?.total_units_in_stock ?? "—"}</strong>
            <span className="metric-caption">Units across active products</span>
          </article>
          <article className="metric-card">
            <div className="metric-topline"><span>NEEDS REPLENISHMENT</span><span className="metric-icon metric-icon-amber" aria-hidden="true">↗</span></div>
            <strong className="metric-value">{isSummaryLoading ? "—" : inventorySummary?.low_stock_product_count ?? "—"}</strong>
            <span className="metric-caption">At or below {inventorySummary?.low_stock_threshold ?? (isThresholdValid ? parsedThreshold : LOW_STOCK_THRESHOLD)} units</span>
          </article>
          <article className="metric-card">
            <div className="metric-topline"><span>OUT OF STOCK</span><span className="metric-icon metric-icon-red" aria-hidden="true">!</span></div>
            <strong className="metric-value">{isSummaryLoading ? "—" : inventorySummary?.out_of_stock_product_count ?? "—"}</strong>
            <span className="metric-caption">Products needing immediate attention</span>
          </article>
        </section>
        {summaryErrorMessage && <p className="inline-error" role="alert">{summaryErrorMessage}</p>}

        {selectedProductId !== null && (
          <section className="details-card" aria-labelledby="product-details-heading" aria-live="polite">
            <div className="details-heading">
              <div>
                <p className="eyebrow">PRODUCT WORKSPACE</p>
                <h2 id="product-details-heading">Product details</h2>
              </div>
              <button className="button button-quiet" type="button" onClick={() => setSelectedProductId(null)}>
                Close <span aria-hidden="true">×</span>
              </button>
            </div>
            {isDetailLoading && <p className="state-message">Loading product details…</p>}
            {detailErrorMessage && <p className="inline-error" role="alert">{detailErrorMessage}</p>}
            {selectedProduct && (
              <div className="details-content">
                <dl className="product-facts">
                  <div><dt>Product</dt><dd>{selectedProduct.name}</dd></div>
                  <div><dt>Product ID</dt><dd>#{selectedProduct.id}</dd></div>
                  <div><dt>Category</dt><dd>{selectedProduct.category}</dd></div>
                  <div><dt>Price</dt><dd>₹{selectedProduct.price.toLocaleString("en-IN")}</dd></div>
                  <div><dt>Current stock</dt><dd>{selectedProduct.stock_quantity} units</dd></div>
                  <div><dt>Status</dt><dd>{selectedProduct.active ? "Active" : "Inactive"}</dd></div>
                </dl>
                <form className="stock-update-form" onSubmit={handleStockUpdate}>
                  <div>
                    <p className="eyebrow">INVENTORY ACTION</p>
                    <label htmlFor="stock-quantity">Set available quantity</label>
                    <small>Enter the new total stock count for this product.</small>
                  </div>
                  <div className="stock-update-controls">
                    <input
                      id="stock-quantity"
                      type="number"
                      min="0"
                      step="1"
                      value={stockQuantityDraft}
                      aria-invalid={Boolean(stockUpdateErrorMessage)}
                      onChange={(event) => setStockQuantityDraft(event.target.value)}
                    />
                    <button className="button button-primary" type="submit" disabled={isStockUpdating}>
                      {isStockUpdating ? "Updating…" : "Update stock"}
                    </button>
                  </div>
                  {stockUpdateErrorMessage && <p className="inline-error" role="alert">{stockUpdateErrorMessage}</p>}
                  {stockUpdateSuccessMessage && <p className="inline-success" role="status">{stockUpdateSuccessMessage}</p>}
                </form>
              </div>
            )}
          </section>
        )}

        <section className="catalogue-card" id="products" aria-labelledby="catalogue-heading">
          <div className="catalogue-heading">
            <div>
              <div className="heading-with-count">
                <h2 id="catalogue-heading">Product catalogue</h2>
                {!isLoading && !errorMessage && <span className="count-badge">{products.length}</span>}
              </div>
              <p>Search products and keep an eye on available stock.</p>
            </div>
            <span className="catalogue-label"><span className="status-dot" /> INVENTORY</span>
          </div>

          <div className="catalogue-toolbar">
            <label className="search-field" htmlFor="product-search">
              <span className="search-icon" aria-hidden="true">⌕</span>
              <input
                id="product-search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search product name…"
              />
              <span className="search-hint">SEARCH</span>
            </label>
            <div className="filters">
              <label className={`filter-toggle${showLowStockOnly ? " is-active" : ""}`} htmlFor="low-stock-only">
                <input
                  id="low-stock-only"
                  type="checkbox"
                  checked={showLowStockOnly}
                  onChange={(event) => setShowLowStockOnly(event.target.checked)}
                />
                <span className="toggle-track" aria-hidden="true"><span /></span>
                <span>Replenishment only</span>
              </label>
              <label className="threshold-control" htmlFor="low-stock-threshold">
                <span>Threshold</span>
                <input
                  id="low-stock-threshold"
                  type="number"
                  min="0"
                  step="1"
                  value={lowStockThreshold}
                  aria-invalid={!isThresholdValid}
                  onChange={(event) => setLowStockThreshold(event.target.value)}
                />
              </label>
            </div>
          </div>
          {!isThresholdValid && (
            <p className="inline-error toolbar-error" role="alert">Threshold must be a non-negative whole number.</p>
          )}

          {isLoading && <p className="state-message">Loading products…</p>}
          {errorMessage && <p className="inline-error state-message" role="alert">{errorMessage}</p>}
          {!isLoading && !errorMessage && isProductThresholdValid && (
            <div className="table-scroll">
              <table className="products-table">
                <thead>
                  <tr>
                    <th scope="col">PRODUCT</th>
                    <th scope="col">CATEGORY</th>
                    <th scope="col" className="numeric-cell">PRICE</th>
                    <th scope="col">AVAILABLE STOCK</th>
                    <th scope="col">STATUS</th>
                    <th scope="col"><span className="visually-hidden">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => {
                    const isOutOfStock = product.stock_quantity === 0;
                    const needsReplenishment =
                      isThresholdValid && product.stock_quantity <= parsedThreshold;
                    const stockStatus = isOutOfStock
                      ? "Out of stock"
                      : needsReplenishment
                        ? "Replenish soon"
                        : "In stock";
                    const stockPercentage = Math.min(product.stock_quantity / 25, 1) * 100;

                    return (
                      <tr key={product.id}>
                        <td>
                          <div className="product-cell">
                            <span className={`product-avatar product-avatar-${product.id % 4}`} aria-hidden="true">
                              {product.name.slice(0, 1)}
                            </span>
                            <span><strong>{product.name}</strong><small>SKU #{product.id}</small></span>
                          </div>
                        </td>
                        <td><span className="category-tag">{product.category}</span></td>
                        <td className="numeric-cell price-cell">₹{product.price.toLocaleString("en-IN")}</td>
                        <td>
                          <div className="stock-cell">
                            <strong>{product.stock_quantity}</strong><span>units</span>
                            <div className="stock-meter" aria-hidden="true">
                              <span className={isOutOfStock ? "meter-empty" : ""} style={{ width: `${stockPercentage}%` }} />
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`status-pill ${isOutOfStock ? "status-empty" : needsReplenishment ? "status-low" : "status-good"}`}>
                            <span className="status-pill-dot" />{stockStatus}
                          </span>
                        </td>
                        <td className="action-cell">
                          <button
                            className="button button-quiet manage-button"
                            type="button"
                            onClick={() => setSelectedProductId(product.id)}
                          >
                            Manage <span aria-hidden="true">→</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {products.length === 0 && (
                    <tr><td className="empty-table" colSpan="6">{showLowStockOnly ? "No products need replenishment at this threshold." : "No products match your search."}</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
          {!isProductThresholdValid && (
            <p className="state-message">Enter a valid threshold to view products needing replenishment.</p>
          )}
          <div className="catalogue-footer">
            <span><span className="footer-dot" /> Stock status uses an inclusive threshold of {isThresholdValid ? parsedThreshold : LOW_STOCK_THRESHOLD} units.</span>
            <span>Prices shown in INR</span>
          </div>
        </section>
      </main>
    </div>
  );
}
