"use client";

import { FormEvent, useEffect, useState } from "react";

import { ShopProfile } from "@/lib/retail/types";

type ShopProfileFormProps = {
  initialProfile: ShopProfile;
  submitLabel: string;
  note?: string;
  message?: string;
  onSubmit: (profile: ShopProfile) => void;
};

function buildInvoicePrefixSuggestion(shopName: string) {
  const suggestion = shopName
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((segment) => segment[0])
    .join("")
    .slice(0, 4);

  return suggestion || "SHOP";
}

export function ShopProfileForm({
  initialProfile,
  submitLabel,
  note,
  message,
  onSubmit
}: ShopProfileFormProps) {
  const [shopName, setShopName] = useState(initialProfile.shopName);
  const [address, setAddress] = useState(initialProfile.address);
  const [phone, setPhone] = useState(initialProfile.phone);
  const [gstNumber, setGstNumber] = useState(initialProfile.gstNumber);
  const [invoicePrefix, setInvoicePrefix] = useState(initialProfile.invoicePrefix);
  const [currency, setCurrency] = useState(initialProfile.currency);

  useEffect(() => {
    setShopName(initialProfile.shopName);
    setAddress(initialProfile.address);
    setPhone(initialProfile.phone);
    setGstNumber(initialProfile.gstNumber);
    setInvoicePrefix(initialProfile.invoicePrefix);
    setCurrency(initialProfile.currency);
  }, [initialProfile]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    onSubmit({
      shopName,
      address,
      phone,
      gstNumber,
      invoicePrefix,
      currency
    });
  }

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      <div className="field-grid">
        <label className="field-group">
          <span>Shop name</span>
          <input
            value={shopName}
            onChange={(event) => setShopName(event.target.value)}
            placeholder="Sonia Retail Mart"
            autoFocus
            required
          />
        </label>

        <label className="field-group">
          <span>Phone</span>
          <input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+91 98765 43210"
          />
        </label>
      </div>

      <label className="field-group">
        <span>Address</span>
        <input
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          placeholder="12 Market Road, Pune"
        />
      </label>

      <div className="field-grid">
        <label className="field-group">
          <span>GST number</span>
          <input
            value={gstNumber}
            onChange={(event) => setGstNumber(event.target.value.toUpperCase())}
            placeholder="27ABCDE1234F1Z5"
          />
        </label>

        <label className="field-group">
          <span>Invoice prefix</span>
          <input
            value={invoicePrefix}
            onChange={(event) => setInvoicePrefix(event.target.value.toUpperCase())}
            placeholder={buildInvoicePrefixSuggestion(shopName)}
          />
        </label>
      </div>

      <label className="field-group">
        <span>Currency</span>
        <input
          value={currency}
          onChange={(event) => setCurrency(event.target.value.toUpperCase())}
          placeholder="INR"
          maxLength={3}
        />
      </label>

      {message ? <p className="form-success">{message}</p> : null}
      {note ? <p className="form-note">{note}</p> : null}

      <button type="submit" className="primary-button">
        {submitLabel}
      </button>
    </form>
  );
}
