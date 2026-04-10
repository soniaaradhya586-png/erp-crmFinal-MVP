"use client";

import { FormEvent, useState } from "react";

import { EmptyState } from "@/components/empty-state";
import { MetricCard } from "@/components/metric-card";
import { SectionCard } from "@/components/section-card";
import { StatusBadge } from "@/components/status-badge";
import { useRetailData } from "@/lib/retail/provider";
import {
  formatCurrency,
  formatDateTimeLabel,
  getInventorySnapshot,
  getLowStockProducts,
  getRecentAdjustments,
  getReorderSuggestions,
  getStockMetrics
} from "@/lib/retail/service";

export function StockScreen() {
  const { state, addProduct, adjustStock } = useRetailData();
  const [search, setSearch] = useState("");
  const [productName, setProductName] = useState("");
  const [sku, setSku] = useState("");
  const [price, setPrice] = useState("");
  const [taxRate, setTaxRate] = useState("5");
  const [stockQty, setStockQty] = useState("");
  const [reorderLevel, setReorderLevel] = useState("");
  const [category, setCategory] = useState("");
  const [vendorName, setVendorName] = useState("");
  const [tracksStock, setTracksStock] = useState(true);
  const [adjustProductId, setAdjustProductId] = useState("");
  const [adjustQty, setAdjustQty] = useState("");
  const [adjustReason, setAdjustReason] = useState("");
  const [adjustNote, setAdjustNote] = useState("");
  const [productMessage, setProductMessage] = useState("");
  const [productErrorMessage, setProductErrorMessage] = useState("");
  const [adjustMessage, setAdjustMessage] = useState("");
  const [adjustErrorMessage, setAdjustErrorMessage] = useState("");

  const metrics = getStockMetrics(state);
  const inventory = getInventorySnapshot(state).filter((product) => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return true;
    }

    return (
      product.name.toLowerCase().includes(query) ||
      product.sku.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query) ||
      product.vendorName.toLowerCase().includes(query)
    );
  });
  const lowStock = getLowStockProducts(state);
  const adjustments = getRecentAdjustments(state).slice(0, 6);
  const reorderSuggestions = getReorderSuggestions(state);

  function handleProductSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProductMessage("");
    setProductErrorMessage("");

    if (!productName.trim() || !sku.trim() || Number(price) <= 0) {
      setProductErrorMessage("Product name, SKU, and selling price are required.");
      return;
    }

    addProduct({
      name: productName,
      sku,
      price: Number(price),
      taxRate: Number(taxRate),
      stockQty: Number(stockQty || "0"),
      reorderLevel: Number(reorderLevel || "0"),
      category,
      vendorName,
      tracksStock
    });

    setProductName("");
    setSku("");
    setPrice("");
    setTaxRate("5");
    setStockQty("");
    setReorderLevel("");
    setCategory("");
    setVendorName("");
    setTracksStock(true);
    setProductMessage("Product added to stock.");
  }

  function handleAdjustSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAdjustMessage("");
    setAdjustErrorMessage("");

    const quantityDelta = Number(adjustQty);
    if (!adjustProductId || !Number.isFinite(quantityDelta) || quantityDelta === 0 || !adjustReason.trim()) {
      setAdjustErrorMessage("Select a product, enter a non-zero quantity change, and add a reason.");
      return;
    }

    adjustStock({
      productId: adjustProductId,
      quantityDelta,
      reason: adjustReason,
      note: adjustNote
    });

    setAdjustProductId("");
    setAdjustQty("");
    setAdjustReason("");
    setAdjustNote("");
    setAdjustMessage("Stock updated successfully.");
  }

  return (
    <>
      <section className="hero-banner hero-banner-wide">
        <div>
          <p className="eyebrow">Stock Control</p>
          <h3>Track quantity, reorder level, and manual corrections without dragging the product team into warehouse complexity.</h3>
          <p className="hero-support">
            The goal is simple: the owner should know what is left, what needs buying, and what changed today.
          </p>
        </div>

        <div className="hero-facts">
          <article>
            <strong>{state.products.length}</strong>
            <span>Products in catalog</span>
          </article>
          <article>
            <strong>{lowStock.length}</strong>
            <span>Low stock items</span>
          </article>
          <article>
            <strong>{adjustments.length}</strong>
            <span>Recent stock corrections</span>
          </article>
        </div>
      </section>

      <section className="metric-grid">
        {metrics.map((metric) => (
          <MetricCard
            key={metric.label}
            label={metric.label}
            value={metric.value}
            detail={metric.detail}
          />
        ))}
      </section>

      <section className="content-grid">
        <SectionCard
          title="Add Product"
          description="Keep the product setup short so staff can add new inventory quickly."
        >
          <form className="form-grid" onSubmit={handleProductSubmit}>
            <div className="field-grid">
              <label className="field-group">
                <span>Product name</span>
                <input
                  value={productName}
                  onChange={(event) => setProductName(event.target.value)}
                  placeholder="Sunflower Oil 1L"
                />
              </label>

              <label className="field-group">
                <span>SKU</span>
                <input
                  value={sku}
                  onChange={(event) => setSku(event.target.value.toUpperCase())}
                  placeholder="OIL-1L"
                />
              </label>
            </div>

            <div className="field-grid">
              <label className="field-group">
                <span>Selling price</span>
                <input
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="165"
                />
              </label>

              <label className="field-group">
                <span>Tax rate</span>
                <input
                  value={taxRate}
                  onChange={(event) => setTaxRate(event.target.value)}
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="5"
                />
              </label>
            </div>

            <div className="field-grid">
              <label className="field-group">
                <span>Opening stock</span>
                <input
                  value={stockQty}
                  onChange={(event) => setStockQty(event.target.value)}
                  type="number"
                  min="0"
                  step="1"
                  placeholder="24"
                />
              </label>

              <label className="field-group">
                <span>Reorder level</span>
                <input
                  value={reorderLevel}
                  onChange={(event) => setReorderLevel(event.target.value)}
                  type="number"
                  min="0"
                  step="1"
                  placeholder="12"
                />
              </label>
            </div>

            <div className="field-grid">
              <label className="field-group">
                <span>Category</span>
                <input
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  placeholder="Grocery"
                />
              </label>

              <label className="field-group">
                <span>Vendor</span>
                <input
                  value={vendorName}
                  onChange={(event) => setVendorName(event.target.value)}
                  placeholder="Patel Wholesale"
                />
              </label>
            </div>

            <div className="field-group checkbox-group">
              <span>Tracking</span>
              <label className="checkbox-inline">
                <input
                  checked={tracksStock}
                  onChange={(event) => setTracksStock(event.target.checked)}
                  type="checkbox"
                />
                <span>This product should affect stock count</span>
              </label>
            </div>

            {productErrorMessage ? <p className="form-error">{productErrorMessage}</p> : null}
            {productMessage ? <p className="form-success">{productMessage}</p> : null}

            <button type="submit" className="primary-button">
              Save product
            </button>
          </form>
        </SectionCard>

        <SectionCard
          title="Adjust Stock"
          description="Use this for receipts, damage, manual count fixes, or shelf transfers."
        >
          <form className="form-grid" onSubmit={handleAdjustSubmit}>
            <label className="field-group">
              <span>Select product</span>
              <select
                value={adjustProductId}
                onChange={(event) => setAdjustProductId(event.target.value)}
              >
                <option value="">Choose product</option>
                {state.products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} | {product.stockQty} in stock
                  </option>
                ))}
              </select>
            </label>

            <div className="field-grid">
              <label className="field-group">
                <span>Quantity change</span>
                <input
                  value={adjustQty}
                  onChange={(event) => setAdjustQty(event.target.value)}
                  type="number"
                  step="1"
                  placeholder="+10 or -2"
                />
              </label>

              <label className="field-group">
                <span>Reason</span>
                <input
                  value={adjustReason}
                  onChange={(event) => setAdjustReason(event.target.value)}
                  placeholder="Supplier delivery received"
                />
              </label>
            </div>

            <label className="field-group">
              <span>Note</span>
              <textarea
                value={adjustNote}
                onChange={(event) => setAdjustNote(event.target.value)}
                rows={3}
                placeholder="Optional context for this change"
              />
            </label>

            {adjustErrorMessage ? <p className="form-error">{adjustErrorMessage}</p> : null}
            {adjustMessage ? <p className="form-success">{adjustMessage}</p> : null}

            <button type="submit" className="primary-button">
              Update stock
            </button>
          </form>
        </SectionCard>
      </section>

      <section className="content-grid content-grid-wide">
        <SectionCard
          title="Inventory Snapshot"
          description="Search across products, SKUs, category, or vendor."
        >
          <div className="form-grid">
            <label className="field-group">
              <span>Search inventory</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Rice, oil, vendor, SKU"
              />
            </label>

            {inventory.length === 0 ? (
              <EmptyState title="No matching products" detail="Try a different search or add a new product." />
            ) : (
              <div className="table-shell">
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>On Hand</th>
                      <th>Reorder</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventory.map((product) => (
                      <tr key={product.id}>
                        <td data-label="Product">
                          <strong className="table-primary">{product.name}</strong>
                          <span className="table-note">{product.vendorName}</span>
                        </td>
                        <td data-label="Category">{product.category}</td>
                        <td data-label="Price">{formatCurrency(product.price, state.profile.currency)}</td>
                        <td data-label="On Hand">{product.tracksStock ? product.stockQty : "Not tracked"}</td>
                        <td data-label="Reorder">{product.tracksStock ? product.reorderLevel : "-"}</td>
                        <td data-label="Status">
                          <StatusBadge tone={product.tone}>
                            {!product.tracksStock
                              ? "Catalog only"
                              : product.stockQty <= product.reorderLevel * 0.75
                                ? "Reorder now"
                                : product.stockQty <= product.reorderLevel
                                  ? "Low stock"
                                  : "Healthy"}
                          </StatusBadge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </SectionCard>

        <SectionCard
          title="Low Stock Queue"
          description="These products need purchase planning before they hurt billing."
        >
          {lowStock.length === 0 ? (
            <EmptyState title="No low stock items" detail="Everything is above reorder level." />
          ) : (
            <div className="stack-list">
              {lowStock.map((product) => (
                <article key={product.id}>
                  <strong>{product.name}</strong>
                  <p>
                    {product.stockQty} left, reorder at {product.reorderLevel}
                  </p>
                  <span>{product.vendorName}</span>
                  <div className="meta-row">
                    <StatusBadge tone={product.tone}>
                      {product.stockQty <= product.reorderLevel * 0.75 ? "Reorder now" : "Low stock"}
                    </StatusBadge>
                  </div>
                </article>
              ))}
            </div>
          )}
        </SectionCard>
      </section>

      <section className="content-grid">
        <SectionCard
          title="Recent Stock Updates"
          description="Manual corrections and received goods should be traceable."
        >
          {adjustments.length === 0 ? (
            <EmptyState title="No adjustments yet" detail="Manual stock changes will appear here." />
          ) : (
            <div className="table-shell">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Change</th>
                    <th>Reason</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {adjustments.map((entry) => (
                    <tr key={entry.id}>
                      <td data-label="Product">{entry.productName}</td>
                      <td data-label="Change">
                        {entry.quantityDelta > 0 ? `+${entry.quantityDelta}` : entry.quantityDelta}
                      </td>
                      <td data-label="Reason">{entry.reason}</td>
                      <td data-label="Time">{formatDateTimeLabel(entry.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Reorder Queue"
          description="Vendors are grouped so a simple purchase pass can happen quickly."
        >
          {reorderSuggestions.length === 0 ? (
            <EmptyState title="No reorders needed" detail="Vendor queue is clear for now." />
          ) : (
            <div className="stack-list">
              {reorderSuggestions.map((entry) => (
                <article key={entry.vendor}>
                  <strong>{entry.vendor}</strong>
                  <p>{entry.items.join(", ")}</p>
                  <span>{entry.amountLabel}</span>
                  <div className="meta-row">
                    <StatusBadge tone="neutral">{entry.eta}</StatusBadge>
                    <StatusBadge tone={entry.tone}>{entry.status}</StatusBadge>
                  </div>
                </article>
              ))}
            </div>
          )}
        </SectionCard>
      </section>
    </>
  );
}
