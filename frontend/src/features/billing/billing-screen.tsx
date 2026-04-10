"use client";

import { FormEvent, useState } from "react";

import { EmptyState } from "@/components/empty-state";
import { SectionCard } from "@/components/section-card";
import { StatusBadge } from "@/components/status-badge";
import { useRetailData } from "@/lib/retail/provider";
import {
  buildBillingPreview,
  formatCurrency,
  formatDateTimeLabel,
  getActiveProducts,
  getRecentBills
} from "@/lib/retail/service";
import { PaymentMode } from "@/lib/retail/types";

const paymentModes: PaymentMode[] = ["CASH", "UPI", "CARD", "UDHAAR"];

export function BillingScreen() {
  const { state, createBill } = useRetailData();
  const [query, setQuery] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("UPI");
  const [note, setNote] = useState("");
  const [cart, setCart] = useState<Array<{ productId: string; quantity: number }>>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const products = getActiveProducts(state).filter((product) => {
    const searchValue = query.trim().toLowerCase();
    if (!searchValue) {
      return true;
    }

    return (
      product.name.toLowerCase().includes(searchValue) ||
      product.sku.toLowerCase().includes(searchValue) ||
      product.category.toLowerCase().includes(searchValue)
    );
  });

  const preview = buildBillingPreview(state, cart);
  const selectedCustomer = state.customers.find((customer) => customer.id === selectedCustomerId);
  const recentBills = getRecentBills(state).slice(0, 4);

  function addToCart(productId: string) {
    setCart((current) => {
      const existing = current.find((item) => item.productId === productId);
      if (existing) {
        return current.map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }

      return [...current, { productId, quantity: 1 }];
    });
    setErrorMessage("");
    setSuccessMessage("");
  }

  function updateQuantity(productId: string, quantity: number) {
    if (quantity <= 0) {
      setCart((current) => current.filter((item) => item.productId !== productId));
      return;
    }

    setCart((current) =>
      current.map((item) => (item.productId === productId ? { ...item, quantity } : item))
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (preview.items.length === 0) {
      setErrorMessage("Add at least one product before saving a bill.");
      return;
    }

    if (paymentMode === "UDHAAR" && !selectedCustomerId) {
      setErrorMessage("Select a customer before saving an udhaar bill.");
      return;
    }

    const result = createBill({
      customerId: selectedCustomerId || undefined,
      paymentMode,
      note,
      items: cart
    });

    setCart([]);
    setSelectedCustomerId("");
    setPaymentMode("UPI");
    setNote("");
    setSuccessMessage(`${result.billNumber} saved for ${formatCurrency(result.total, state.profile.currency)}.`);
  }

  return (
    <>
      <section className="hero-banner hero-banner-wide">
        <div>
          <p className="eyebrow">Counter Billing</p>
          <h3>Build a bill in seconds, choose payment mode, and keep stock and udhaar updated automatically.</h3>
          <p className="hero-support">
            This flow is optimized for real shop work: quick item add, minimal fields, and a clear total.
          </p>
        </div>

        <div className="hero-facts">
          <article>
            <strong>{preview.items.length}</strong>
            <span>Line items in current bill</span>
          </article>
          <article>
            <strong>{formatCurrency(preview.total, state.profile.currency)}</strong>
            <span>Running total</span>
          </article>
          <article>
            <strong>{selectedCustomer?.name ?? "Walk-in"}</strong>
            <span>Current customer selection</span>
          </article>
        </div>
      </section>

      <section className="content-grid content-grid-wide">
        <SectionCard
          title="Product Picker"
          description="Tap products to add them to the bill. Search is kept simple for fast counter use."
        >
          <div className="form-grid">
            <label className="field-group">
              <span>Search product</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rice, oil, notebook, SKU"
              />
            </label>

            <div className="quick-grid">
              {products.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  className="quick-card"
                  onClick={() => addToCart(product.id)}
                >
                  <strong>{product.name}</strong>
                  <span>{product.sku}</span>
                  <small>{formatCurrency(product.price, state.profile.currency)}</small>
                </button>
              ))}
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Current Bill"
          description="Keep the bill summary large and obvious so the cashier does not lose context."
          className="mobile-priority-section"
        >
          <form className="form-grid" onSubmit={handleSubmit}>
            <div className="field-grid">
              <label className="field-group">
                <span>Customer</span>
                <select
                  value={selectedCustomerId}
                  onChange={(event) => setSelectedCustomerId(event.target.value)}
                >
                  <option value="">Walk-in customer</option>
                  {state.customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} | {formatCurrency(customer.balance, state.profile.currency)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field-group">
                <span>Bill note</span>
                <input
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Optional note for this sale"
                />
              </label>
            </div>

            <div className="segmented-row">
              {paymentModes.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={paymentMode === mode ? "segmented-button active" : "segmented-button"}
                  onClick={() => setPaymentMode(mode)}
                >
                  {mode}
                </button>
              ))}
            </div>

            {preview.items.length === 0 ? (
              <EmptyState
                title="No products added"
                detail="Tap any product in the picker to start the bill."
              />
            ) : (
              <div className="stack-list">
                {preview.items.map((item) => (
                  <article key={item.productId} className="cart-row">
                    <div>
                      <strong>{item.name}</strong>
                      <p>
                        {formatCurrency(item.unitPrice, state.profile.currency)} | Tax {item.taxRate}%
                      </p>
                    </div>

                    <div className="stepper">
                      <button
                        type="button"
                        className="ghost-button"
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      >
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        className="ghost-button"
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>

                    <strong>{formatCurrency(item.lineTotal, state.profile.currency)}</strong>
                  </article>
                ))}
              </div>
            )}

            <div className="summary-panel">
              <div className="summary-row">
                <span>Subtotal</span>
                <strong>{formatCurrency(preview.subtotal, state.profile.currency)}</strong>
              </div>
              <div className="summary-row">
                <span>Tax</span>
                <strong>{formatCurrency(preview.taxTotal, state.profile.currency)}</strong>
              </div>
              <div className="summary-row summary-row-total">
                <span>Total</span>
                <strong>{formatCurrency(preview.total, state.profile.currency)}</strong>
              </div>
            </div>

            {errorMessage ? <p className="form-error">{errorMessage}</p> : null}
            {successMessage ? <p className="form-success">{successMessage}</p> : null}

            <div className="action-row">
              <button type="submit" className="primary-button">
                Save bill
              </button>
              {paymentMode === "UDHAAR" ? (
                <StatusBadge tone="warning">Customer is required for udhaar</StatusBadge>
              ) : (
                <StatusBadge tone="success">Stock will update after save</StatusBadge>
              )}
            </div>
          </form>
        </SectionCard>
      </section>

      <section className="content-grid">
        <SectionCard
          title="Selected Customer"
          description="Show balance context before the cashier commits an udhaar bill."
        >
          {selectedCustomer ? (
            <div className="stack-list">
              <article>
                <strong>{selectedCustomer.name}</strong>
                <p>{formatCurrency(selectedCustomer.balance, state.profile.currency)} pending</p>
                <span>
                  {selectedCustomer.area} | {selectedCustomer.phone}
                </span>
              </article>
              <article>
                <strong>Notes</strong>
                <p>{selectedCustomer.notes || "No customer note saved yet."}</p>
              </article>
            </div>
          ) : (
            <EmptyState
              title="Walk-in mode active"
              detail="Select a customer only when the sale needs ledger tracking."
            />
          )}
        </SectionCard>

        <SectionCard
          title="Recent Bills"
          description="The latest saved bills stay visible for quick cross-checking at the counter."
        >
          {recentBills.length === 0 ? (
            <EmptyState title="No recent bills" detail="New bills will appear here immediately after save." />
          ) : (
            <div className="stack-list">
              {recentBills.map((bill) => (
                <article key={bill.id}>
                  <strong>{bill.billNumber}</strong>
                  <p>
                    {bill.customerName} | {formatCurrency(bill.total, state.profile.currency)}
                  </p>
                  <span>{formatDateTimeLabel(bill.createdAt)}</span>
                  <div className="meta-row">
                    <StatusBadge tone={bill.paymentMode === "UDHAAR" ? "warning" : "success"}>
                      {bill.paymentMode}
                    </StatusBadge>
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
