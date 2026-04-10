"use client";

import { useState } from "react";

import { EmptyState } from "@/components/empty-state";
import { MetricCard } from "@/components/metric-card";
import { SectionCard } from "@/components/section-card";
import { StatusBadge } from "@/components/status-badge";
import { useRetailData } from "@/lib/retail/provider";
import {
  formatCurrency,
  formatDateTimeLabel,
  getPaymentModeSummary,
  getRecentBills
} from "@/lib/retail/service";
import { PaymentMode } from "@/lib/retail/types";

const paymentModes: Array<PaymentMode | "ALL"> = ["ALL", "CASH", "UPI", "CARD", "UDHAAR"];

export function BillsScreen() {
  const { state } = useRetailData();
  const [search, setSearch] = useState("");
  const [paymentMode, setPaymentMode] = useState<PaymentMode | "ALL">("ALL");

  const bills = getRecentBills(state).filter((bill) => {
    const query = search.trim().toLowerCase();
    const matchesQuery =
      !query ||
      bill.billNumber.toLowerCase().includes(query) ||
      bill.customerName.toLowerCase().includes(query) ||
      bill.items.some((item) => item.name.toLowerCase().includes(query));
    const matchesMode = paymentMode === "ALL" || bill.paymentMode === paymentMode;

    return matchesQuery && matchesMode;
  });

  const totalValue = bills.reduce((sum, bill) => sum + bill.total, 0);
  const paymentSummary = getPaymentModeSummary(state);
  const averageBill = bills.length === 0 ? 0 : totalValue / bills.length;
  const udhaarBills = bills.filter((bill) => bill.paymentMode === "UDHAAR").length;

  const metrics = [
    {
      label: "Visible Bills",
      value: String(bills.length),
      detail: "Based on current filters"
    },
    {
      label: "Visible Sales",
      value: formatCurrency(totalValue, state.profile.currency),
      detail: "Combined bill total"
    },
    {
      label: "Average Bill",
      value: formatCurrency(averageBill, state.profile.currency),
      detail: "Useful for ticket-size tracking"
    },
    {
      label: "Udhaar Bills",
      value: String(udhaarBills),
      detail: "Bills that increased ledger balance"
    }
  ];

  return (
    <>
      <section className="hero-banner hero-banner-wide">
        <div>
          <p className="eyebrow">Bills and Transactions</p>
          <h3>Find any bill fast, review payment mix, and keep reprint-friendly transaction history in one place.</h3>
          <p className="hero-support">
            This is the daily record screen for the owner when they need to confirm what was sold and how it was paid.
          </p>
        </div>

        <div className="hero-facts">
          <article>
            <strong>{state.bills.length}</strong>
            <span>Total bills saved</span>
          </article>
          <article>
            <strong>{paymentSummary.length}</strong>
            <span>Payment modes used</span>
          </article>
          <article>
            <strong>{state.profile.invoicePrefix}</strong>
            <span>Bill numbering stays consistent</span>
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

      <section className="content-grid content-grid-wide">
        <SectionCard
          title="Bill History"
          description="Search by bill number, customer, or item name. Keep it quick and readable."
        >
          <div className="form-grid">
            <div className="field-grid">
              <label className="field-group">
                <span>Search bills</span>
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="SRM-1044, Anita, oil"
                />
              </label>

              <label className="field-group">
                <span>Payment mode</span>
                <select
                  value={paymentMode}
                  onChange={(event) => setPaymentMode(event.target.value as PaymentMode | "ALL")}
                >
                  {paymentModes.map((mode) => (
                    <option key={mode} value={mode}>
                      {mode}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {bills.length === 0 ? (
              <EmptyState title="No matching bills" detail="Change your filters or create a new bill." />
            ) : (
              <div className="table-shell">
                <table>
                  <thead>
                    <tr>
                      <th>Bill</th>
                      <th>Customer</th>
                      <th>Items</th>
                      <th>Mode</th>
                      <th>Total</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bills.map((bill) => (
                      <tr key={bill.id}>
                        <td data-label="Bill">{bill.billNumber}</td>
                        <td data-label="Customer">{bill.customerName}</td>
                        <td data-label="Items">{bill.items.reduce((sum, item) => sum + item.quantity, 0)} items</td>
                        <td data-label="Mode">
                          <StatusBadge tone={bill.paymentMode === "UDHAAR" ? "warning" : "success"}>
                            {bill.paymentMode}
                          </StatusBadge>
                        </td>
                        <td data-label="Total">{formatCurrency(bill.total, state.profile.currency)}</td>
                        <td data-label="Time">{formatDateTimeLabel(bill.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </SectionCard>

        <SectionCard
          title="Payment Mix"
          description="This keeps the owner aware of how money is moving through the shop."
        >
          {paymentSummary.length === 0 ? (
            <EmptyState title="No bill data yet" detail="Payment mix will appear once bills are saved." />
          ) : (
            <div className="stack-list">
              {paymentSummary.map((entry) => (
                <article key={entry.mode}>
                  <strong>{entry.mode}</strong>
                  <p>{entry.amount}</p>
                  <span>{entry.detail}</span>
                </article>
              ))}
            </div>
          )}
        </SectionCard>
      </section>
    </>
  );
}
