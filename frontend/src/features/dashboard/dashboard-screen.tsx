"use client";

import { EmptyState } from "@/components/empty-state";
import { MetricCard } from "@/components/metric-card";
import { SectionCard } from "@/components/section-card";
import { StatusBadge } from "@/components/status-badge";
import {
  formatCurrency,
  formatDateTimeLabel,
  getDashboardFocusItems,
  getDashboardMetrics,
  getLowStockProducts,
  getOutstandingCustomers,
  getRecentBills
} from "@/lib/retail/service";
import { useRetailData } from "@/lib/retail/provider";

export function DashboardScreen() {
  const { state } = useRetailData();
  const metrics = getDashboardMetrics(state);
  const focusItems = getDashboardFocusItems(state);
  const recentBills = getRecentBills(state).slice(0, 5);
  const lowStock = getLowStockProducts(state).slice(0, 4);
  const pendingCustomers = getOutstandingCustomers(state).slice(0, 4);

  return (
    <>
      <section className="hero-banner hero-banner-wide">
        <div>
          <p className="eyebrow">Daily Control Room</p>
          <h3>{state.profile.shopName} keeps billing, udhaar, and stock in one fast retail workspace.</h3>
          <p className="hero-support">
            Use this screen to decide what needs action first: collect dues, restock shelves, and
            keep counter billing moving.
          </p>
        </div>

        <div className="hero-facts">
          <article>
            <strong>{state.products.length}</strong>
            <span>Products ready for billing</span>
          </article>
          <article>
            <strong>{state.customers.length}</strong>
            <span>Ledger customers tracked</span>
          </article>
          <article>
            <strong>{state.profile.invoicePrefix}</strong>
            <span>Invoice prefix and shop identity saved</span>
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
          title="Today's Focus"
          description="These are the highest-value actions for the owner before the day gets busy."
        >
          {focusItems.length === 0 ? (
            <EmptyState
              title="No urgent actions"
              detail="Billing, collections, and stock are all in a stable state."
            />
          ) : (
            <div className="stack-list">
              {focusItems.map((item) => (
                <article key={item.title}>
                  <strong>{item.title}</strong>
                  <p>{item.detail}</p>
                  <StatusBadge tone={item.tone}>{item.badge}</StatusBadge>
                </article>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Udhaar Priority"
          description="Customers with the largest balances should stay visible on the home screen."
        >
          {pendingCustomers.length === 0 ? (
            <EmptyState title="No pending udhaar" detail="All ledger customers are settled." />
          ) : (
            <div className="stack-list">
              {pendingCustomers.map((customer) => (
                <article key={customer.id}>
                  <strong>{customer.name}</strong>
                  <p>{formatCurrency(customer.balance, state.profile.currency)}</p>
                  <span>
                    {customer.area} | {customer.phone}
                  </span>
                  <div className="meta-row">
                    <StatusBadge tone={customer.tone}>Collection</StatusBadge>
                  </div>
                </article>
              ))}
            </div>
          )}
        </SectionCard>
      </section>

      <section className="content-grid">
        <SectionCard
          title="Recent Bills"
          description="The latest counter activity stays visible without opening a heavy report."
        >
          {recentBills.length === 0 ? (
            <EmptyState title="No bills yet" detail="Create the first bill from the billing screen." />
          ) : (
            <div className="table-shell">
              <table>
                <thead>
                  <tr>
                    <th>Bill</th>
                    <th>Customer</th>
                    <th>Mode</th>
                    <th>Total</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBills.map((bill) => (
                    <tr key={bill.id}>
                      <td data-label="Bill">{bill.billNumber}</td>
                      <td data-label="Customer">{bill.customerName}</td>
                      <td data-label="Mode">{bill.paymentMode}</td>
                      <td data-label="Total">{formatCurrency(bill.total, state.profile.currency)}</td>
                      <td data-label="Time">{formatDateTimeLabel(bill.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Low Stock Queue"
          description="The owner should know what will run out before the evening rush starts."
        >
          {lowStock.length === 0 ? (
            <EmptyState title="Stock is healthy" detail="Nothing is below reorder level right now." />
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
    </>
  );
}
