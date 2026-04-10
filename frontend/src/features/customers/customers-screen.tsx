"use client";

import { FormEvent, useState } from "react";

import { EmptyState } from "@/components/empty-state";
import { MetricCard } from "@/components/metric-card";
import { SectionCard } from "@/components/section-card";
import { StatusBadge } from "@/components/status-badge";
import { useRetailData } from "@/lib/retail/provider";
import {
  formatCurrency,
  formatDateLabel,
  formatTimeLabel,
  getCustomerMetrics,
  getOutstandingCustomers,
  getRecentPayments,
  getReminderQueue
} from "@/lib/retail/service";
import { PaymentMode } from "@/lib/retail/types";

const collectionModes: PaymentMode[] = ["CASH", "UPI", "CARD"];

function buildWhatsAppLink(phone: string, message: string) {
  const sanitized = phone.replace(/[^\d]/g, "");
  return `https://wa.me/${sanitized}?text=${encodeURIComponent(message)}`;
}

function buildCallLink(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function CustomersScreen() {
  const { state, addCustomer, markReminderSent, recordPayment } = useRetailData();
  const [search, setSearch] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerArea, setCustomerArea] = useState("");
  const [customerNotes, setCustomerNotes] = useState("");
  const [customerWhatsApp, setCustomerWhatsApp] = useState(true);
  const [paymentCustomerId, setPaymentCustomerId] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("UPI");
  const [paymentNote, setPaymentNote] = useState("");
  const [customerErrorMessage, setCustomerErrorMessage] = useState("");
  const [customerSuccessMessage, setCustomerSuccessMessage] = useState("");
  const [paymentErrorMessage, setPaymentErrorMessage] = useState("");
  const [paymentSuccessMessage, setPaymentSuccessMessage] = useState("");

  const metrics = getCustomerMetrics(state);
  const customers = getOutstandingCustomers(state).filter((customer) => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return true;
    }

    return (
      customer.name.toLowerCase().includes(query) ||
      customer.phone.includes(query) ||
      customer.area.toLowerCase().includes(query)
    );
  });
  const recentPayments = getRecentPayments(state).slice(0, 6);
  const reminders = getReminderQueue(state).filter((entry) => entry.status !== "SENT");

  function handleCustomerSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCustomerErrorMessage("");
    setCustomerSuccessMessage("");

    if (!customerName.trim() || !customerPhone.trim()) {
      setCustomerErrorMessage("Customer name and phone are required.");
      return;
    }

    const duplicate = state.customers.find((customer) => customer.phone === customerPhone.trim());
    if (duplicate) {
      setCustomerErrorMessage("That phone number already exists in the customer list.");
      return;
    }

    addCustomer({
      name: customerName,
      phone: customerPhone,
      area: customerArea,
      notes: customerNotes,
      whatsappOptIn: customerWhatsApp
    });

    setCustomerName("");
    setCustomerPhone("");
    setCustomerArea("");
    setCustomerNotes("");
    setCustomerWhatsApp(true);
    setCustomerSuccessMessage("Customer added to the udhaar list.");
  }

  function handlePaymentSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPaymentErrorMessage("");
    setPaymentSuccessMessage("");

    const amount = Number(paymentAmount);
    if (!paymentCustomerId || !Number.isFinite(amount) || amount <= 0) {
      setPaymentErrorMessage("Select a customer and enter a valid payment amount.");
      return;
    }

    recordPayment({
      customerId: paymentCustomerId,
      amount,
      mode: paymentMode,
      note: paymentNote
    });

    setPaymentAmount("");
    setPaymentCustomerId("");
    setPaymentMode("UPI");
    setPaymentNote("");
    setPaymentSuccessMessage("Payment recorded and customer balance updated.");
  }

  return (
    <>
      <section className="hero-banner hero-banner-wide">
        <div>
          <p className="eyebrow">Customers and Udhaar</p>
          <h3>Track balances, log collections, and push reminders without losing the simplicity of a kirana workflow.</h3>
          <p className="hero-support">
            This screen is tuned for the actual collection loop: see who owes money, record payment, and send the next reminder.
          </p>
        </div>

        <div className="hero-facts">
          <article>
            <strong>{state.customers.length}</strong>
            <span>Customers on record</span>
          </article>
          <article>
            <strong>{reminders.length}</strong>
            <span>Active reminders pending</span>
          </article>
          <article>
            <strong>{recentPayments.length}</strong>
            <span>Recent collection entries</span>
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
          title="Add Customer"
          description="Keep new ledger customers light: name, phone, area, and one note."
        >
          <form className="form-grid" onSubmit={handleCustomerSubmit}>
            <div className="field-grid">
              <label className="field-group">
                <span>Customer name</span>
                <input
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                  placeholder="Anita Boutique"
                />
              </label>

              <label className="field-group">
                <span>Phone</span>
                <input
                  value={customerPhone}
                  onChange={(event) => setCustomerPhone(event.target.value)}
                  placeholder="+91 98..."
                />
              </label>
            </div>

            <div className="field-grid">
              <label className="field-group">
                <span>Area</span>
                <input
                  value={customerArea}
                  onChange={(event) => setCustomerArea(event.target.value)}
                  placeholder="Camp, Katraj, Hadapsar"
                />
              </label>

              <div className="field-group checkbox-group">
                <span>Reminder channel</span>
                <label className="checkbox-inline">
                  <input
                    checked={customerWhatsApp}
                    onChange={(event) => setCustomerWhatsApp(event.target.checked)}
                    type="checkbox"
                  />
                  <span>WhatsApp reminders allowed</span>
                </label>
              </div>
            </div>

            <label className="field-group">
              <span>Collection note</span>
              <textarea
                value={customerNotes}
                onChange={(event) => setCustomerNotes(event.target.value)}
                placeholder="Best time to contact, collection promise, delivery note"
                rows={3}
              />
            </label>

            {customerErrorMessage ? <p className="form-error">{customerErrorMessage}</p> : null}
            {customerSuccessMessage ? <p className="form-success">{customerSuccessMessage}</p> : null}

            <button type="submit" className="primary-button">
              Save customer
            </button>
          </form>
        </SectionCard>

        <SectionCard
          title="Log Payment"
          description="Record collections immediately so the balance list stays reliable."
        >
          <form className="form-grid" onSubmit={handlePaymentSubmit}>
            <label className="field-group">
              <span>Select customer</span>
              <select
                value={paymentCustomerId}
                onChange={(event) => setPaymentCustomerId(event.target.value)}
              >
                <option value="">Choose a customer</option>
                {state.customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name} | {formatCurrency(customer.balance, state.profile.currency)}
                  </option>
                ))}
              </select>
            </label>

            <div className="field-grid">
              <label className="field-group">
                <span>Amount</span>
                <input
                  value={paymentAmount}
                  onChange={(event) => setPaymentAmount(event.target.value)}
                  placeholder="1000"
                  type="number"
                  min="1"
                  step="0.01"
                />
              </label>

              <label className="field-group">
                <span>Mode</span>
                <select value={paymentMode} onChange={(event) => setPaymentMode(event.target.value as PaymentMode)}>
                  {collectionModes.map((mode) => (
                    <option key={mode} value={mode}>
                      {mode}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="field-group">
              <span>Note</span>
              <input
                value={paymentNote}
                onChange={(event) => setPaymentNote(event.target.value)}
                placeholder="Part payment, promised next date, payment screenshot"
              />
            </label>

            {paymentErrorMessage ? <p className="form-error">{paymentErrorMessage}</p> : null}
            {paymentSuccessMessage ? <p className="form-success">{paymentSuccessMessage}</p> : null}

            <button type="submit" className="primary-button">
              Save payment
            </button>
          </form>
        </SectionCard>
      </section>

      <section className="content-grid content-grid-wide">
        <SectionCard
          title="Pending Customers"
          description="The balance list stays sorted by urgency so the owner knows who to chase first."
        >
          <div className="form-grid">
            <label className="field-group">
              <span>Search customer</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Name, phone, area"
              />
            </label>

            {customers.length === 0 ? (
              <EmptyState title="No matching customers" detail="Try a different search or add a new customer." />
            ) : (
              <div className="table-shell">
                <table>
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Area</th>
                      <th>Balance</th>
                      <th>Last Payment</th>
                      <th>Next Move</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((customer) => (
                      <tr key={customer.id}>
                        <td data-label="Customer">
                          <strong className="table-primary">{customer.name}</strong>
                          <span className="table-note">{customer.phone}</span>
                        </td>
                        <td data-label="Area">{customer.area}</td>
                        <td data-label="Balance">{formatCurrency(customer.balance, state.profile.currency)}</td>
                        <td data-label="Last Payment">
                          {customer.lastPaymentAt ? formatDateLabel(customer.lastPaymentAt) : "No payment yet"}
                        </td>
                        <td data-label="Next Move">
                          <StatusBadge tone={customer.tone}>
                            {customer.balance >= 4000 ? "Urgent collection" : "Follow-up"}
                          </StatusBadge>
                          <span className="table-note">{customer.notes}</span>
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
          title="Reminder Queue"
          description="WhatsApp or call reminders can be triggered straight from the queue."
        >
          {reminders.length === 0 ? (
            <EmptyState title="No reminders pending" detail="Create an udhaar bill or add a manual customer note." />
          ) : (
            <div className="stack-list">
              {reminders.map((reminder) => (
                <article key={reminder.id}>
                  <strong>{reminder.customerName}</strong>
                  <p>{formatCurrency(reminder.dueAmount, state.profile.currency)} due</p>
                  <span>{reminder.note}</span>
                  <div className="meta-row">
                    <StatusBadge tone={reminder.status === "NEEDS_REVIEW" ? "warning" : "success"}>
                      {reminder.channel}
                    </StatusBadge>
                    <StatusBadge tone="neutral">{formatTimeLabel(reminder.scheduledAt)}</StatusBadge>
                  </div>
                  <div className="action-row">
                    <a
                      className="secondary-button"
                      href={
                        reminder.channel === "WHATSAPP"
                          ? buildWhatsAppLink(
                              reminder.phone,
                              `Namaste ${reminder.customerName}, your pending amount is ${formatCurrency(
                                reminder.dueAmount,
                                state.profile.currency
                              )}. ${reminder.note}`
                            )
                          : buildCallLink(reminder.phone)
                      }
                      target={reminder.channel === "WHATSAPP" ? "_blank" : undefined}
                      rel={reminder.channel === "WHATSAPP" ? "noreferrer" : undefined}
                    >
                      {reminder.channel === "WHATSAPP" ? "Open WhatsApp" : "Call customer"}
                    </a>
                    <button
                      type="button"
                      className="ghost-button"
                      onClick={() => markReminderSent(reminder.id)}
                    >
                      Mark sent
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </SectionCard>
      </section>

      <section className="content-grid">
        <SectionCard
          title="Recent Payments"
          description="Collections should be easy to verify through the day."
        >
          {recentPayments.length === 0 ? (
            <EmptyState title="No payments yet" detail="Payment entries will appear here as soon as they are logged." />
          ) : (
            <div className="table-shell">
              <table>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Mode</th>
                    <th>Time</th>
                    <th>Note</th>
                  </tr>
                </thead>
                <tbody>
                  {recentPayments.map((payment) => (
                    <tr key={payment.id}>
                      <td data-label="Customer">{payment.customerName}</td>
                      <td data-label="Amount">{formatCurrency(payment.amount, state.profile.currency)}</td>
                      <td data-label="Mode">{payment.mode}</td>
                      <td data-label="Time">{formatTimeLabel(payment.createdAt)}</td>
                      <td data-label="Note">{payment.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Collection Playbook"
          description="Keep the process simple enough for real daily usage."
        >
          <div className="stack-list">
            <article>
              <strong>1. Check top balances first</strong>
              <p>Call or message customers with the highest due amount before the day gets busy.</p>
            </article>
            <article>
              <strong>2. Record payment immediately</strong>
              <p>Do not wait until evening. The value of the screen depends on clean running balances.</p>
            </article>
            <article>
              <strong>3. Keep reminders light</strong>
              <p>Short WhatsApp messages and clear due amounts are enough for the MVP.</p>
            </article>
          </div>
        </SectionCard>
      </section>
    </>
  );
}
