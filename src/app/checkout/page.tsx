"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  EXPRESS_SHIPPING_USD,
  FREE_SHIPPING_USD,
  getItemUnitPriceUsd,
  getWhatsAppUrl,
  useStore,
  WHOLESALE_MIN_QTY,
} from "@/context/StoreContext";
import { ArrowRightIcon, CheckIcon } from "@/components/Icons";

const COUNTRIES = [
  "Cameroon",
  "Nigeria",
  "Senegal",
  "Côte d'Ivoire",
  "Ghana",
  "Other / Diaspora",
];

const PAYMENT_PREFERENCES = [
  "MTN MoMo (Arranged on WhatsApp)",
  "Orange Money (Arranged on WhatsApp)",
  "Bank Transfer (Arranged on WhatsApp)",
  "Pay on Delivery (Cash / MoMo to Rider)",
] as const;

export default function CheckoutPage() {
  const {
    cart,
    subtotal,
    discount,
    total,
    promoCode,
    clearCart,
    formatPrice,
    currency,
  } = useStore();

  const [shippingMethod, setShippingMethod] = useState<"express" | "pickup">(
    "express"
  );
  const [paymentPref, setPaymentPref] = useState<string>(
    PAYMENT_PREFERENCES[0]
  );
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderRef, setOrderRef] = useState("");
  const [lastWhatsappUrl, setLastWhatsappUrl] = useState("");

  const [form, setForm] = useState({
    phone: "",
    email: "",
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    quarter: "",
    country: "Cameroon",
    notes: "",
  });

  const shippingUsd =
    subtotal >= FREE_SHIPPING_USD || shippingMethod === "pickup"
      ? 0
      : EXPRESS_SHIPPING_USD;
  const finalTotalUsd = total + shippingUsd;

  const buildOrderMessage = (refCode: string) => {
    const itemsText = cart
      .map((item) => {
        const unitUsd = getItemUnitPriceUsd(item.product.price, item.quantity);
        const lineTotal = formatPrice(unitUsd * item.quantity);
        const tag =
          item.quantity >= WHOLESALE_MIN_QTY ? " [WHOLESALE]" : "";
        return `• ${item.product.name}${tag}\n  Color: ${item.color} | Size: ${item.size} | Qty: ${item.quantity} = ${lineTotal}`;
      })
      .join("\n");

    const lines = [
      `*NEW ORDER — MA AYUK (${refCode})*`,
      `Currency: ${currency}`,
      ``,
      `*Items:*`,
      itemsText,
      ``,
      `Subtotal: ${formatPrice(subtotal)}`,
      discount > 0 ? `Promo (${promoCode}): -${formatPrice(discount)}` : null,
      `Dispatch: ${
        shippingUsd === 0 ? "Free / Pickup" : formatPrice(shippingUsd)
      } (${shippingMethod === "pickup" ? "Atelier Pickup" : "Express Rider"})`,
      `*Total: ${formatPrice(finalTotalUsd)}*`,
      ``,
      `*Customer & Delivery:*`,
      `Name: ${form.firstName} ${form.lastName}`,
      `Phone/WhatsApp: ${form.phone}`,
      form.email ? `Email: ${form.email}` : null,
      `Location: ${form.address}, ${form.quarter ? form.quarter + ", " : ""}${form.city}, ${form.country}`,
      `Preferred Payment: ${paymentPref}`,
      form.notes ? `Notes: ${form.notes}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    return lines;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const refCode = `MA-${Math.floor(100000 + Math.random() * 900000)}`;
    const waUrl = getWhatsAppUrl(buildOrderMessage(refCode));
    setOrderRef(refCode);
    setLastWhatsappUrl(waUrl);
    window.open(waUrl, "_blank", "noopener,noreferrer");
    clearCart();
    setOrderPlaced(true);
  };

  if (orderPlaced) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-8 py-24 text-center space-y-6">
        <div className="w-12 h-12 mx-auto border border-[#064E3B] bg-[#E4EDE7] text-[#064E3B] flex items-center justify-center rounded-full">
          <CheckIcon className="w-6 h-6" />
        </div>
        <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#B85332]">
          Order Ready &middot; {orderRef}
        </p>
        <h1 className="font-serif text-3xl font-semibold tracking-tight">
          Sent to WhatsApp Concierge
        </h1>
        <p className="text-sm text-[#6E6259] leading-relaxed">
          No payment was charged on this site. Your itemized order has been
          prepared for WhatsApp so we can confirm availability, delivery, and
          payment directly with you.
        </p>
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          {lastWhatsappUrl && (
            <a
              href={lastWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#25D366] text-white text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#1EBE57] transition-colors rounded"
            >
              <span>Open WhatsApp Order</span>
              <ArrowRightIcon className="w-4 h-4" />
            </a>
          )}
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#1A1410] text-white text-xs uppercase tracking-[0.18em] hover:bg-[#064E3B] transition-colors rounded"
          >
            <span>Return to Store</span>
          </Link>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-8 py-24 text-center space-y-5">
        <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#8C7A6B]">
          Order Checkout
        </p>
        <h1 className="font-serif text-2xl font-semibold">
          Your shopping bag is empty.
        </h1>
        <p className="text-sm text-[#6E6259]">
          Add dresses, shoes, or wholesale packs from the collection before
          sending your order on WhatsApp.
        </p>
        <div className="pt-2">
          <Link
            href="/#collection"
            className="inline-block px-7 py-3.5 bg-[#1B6B2F] text-white text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#064E3B] transition-colors rounded"
          >
            Explore Collection
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-10 sm:py-16">
      <div className="mb-10 pb-6 border-b border-[#E2D8CA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#B85332]">
            MA AYUK &middot; Direct WhatsApp Order (No Online Payment)
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight mt-1">
            Delivery &amp; Order Confirmation
          </h1>
        </div>
        <Link
          href="/#collection"
          className="text-[11px] uppercase tracking-[0.18em] text-[#6E6259] hover:text-[#1A1410] underline underline-offset-4"
        >
          Continue Shopping
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Left: Delivery & WhatsApp Order Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-8">
          {/* Contact */}
          <section className="space-y-4">
            <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-[#064E3B]">
              01. Your Contact
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="WhatsApp / Phone (+237, +234...)"
                className="w-full px-4 py-3 text-sm bg-white border border-[#D4C7B4] outline-none focus:border-[#064E3B]"
              />
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Email address (optional)"
                className="w-full px-4 py-3 text-sm bg-white border border-[#D4C7B4] outline-none focus:border-[#064E3B]"
              />
            </div>
          </section>

          {/* Delivery Address */}
          <section className="space-y-4">
            <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-[#064E3B]">
              02. Delivery Location
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={form.firstName}
                onChange={(e) =>
                  setForm({ ...form, firstName: e.target.value })
                }
                placeholder="First name"
                className="w-full px-4 py-3 text-sm bg-white border border-[#D4C7B4] outline-none focus:border-[#064E3B]"
              />
              <input
                type="text"
                required
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                placeholder="Last name"
                className="w-full px-4 py-3 text-sm bg-white border border-[#D4C7B4] outline-none focus:border-[#064E3B]"
              />
            </div>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Street address or landmark"
              className="w-full px-4 py-3 text-sm bg-white border border-[#D4C7B4] outline-none focus:border-[#064E3B]"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="City (Douala, Lagos...)"
                className="w-full px-4 py-3 text-sm bg-white border border-[#D4C7B4] outline-none focus:border-[#064E3B]"
              />
              <input
                type="text"
                value={form.quarter}
                onChange={(e) => setForm({ ...form, quarter: e.target.value })}
                placeholder="Quarter / Area"
                className="w-full px-4 py-3 text-sm bg-white border border-[#D4C7B4] outline-none focus:border-[#064E3B]"
              />
              <select
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="w-full px-4 py-3 text-sm bg-white border border-[#D4C7B4] outline-none focus:border-[#064E3B]"
              >
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* Delivery Method */}
          <section className="space-y-4">
            <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-[#064E3B]">
              03. Dispatch Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShippingMethod("express")}
                className={`p-4 text-left border transition-colors cursor-pointer ${
                  shippingMethod === "express"
                    ? "border-[#064E3B] bg-[#E4EDE7]/60"
                    : "border-[#D4C7B4] bg-white"
                }`}
              >
                <div className="flex justify-between text-xs uppercase tracking-[0.16em] font-semibold">
                  <span>Express Rider / DHL</span>
                  <span className="font-mono">
                    {subtotal >= FREE_SHIPPING_USD
                      ? "Free"
                      : formatPrice(EXPRESS_SHIPPING_USD)}
                  </span>
                </div>
                <p className="text-xs text-[#6E6259] mt-1">
                  Same-day in Douala &amp; Lagos &middot; 2&ndash;4 days regional
                </p>
              </button>

              <button
                type="button"
                onClick={() => setShippingMethod("pickup")}
                className={`p-4 text-left border transition-colors cursor-pointer ${
                  shippingMethod === "pickup"
                    ? "border-[#064E3B] bg-[#E4EDE7]/60"
                    : "border-[#D4C7B4] bg-white"
                }`}
              >
                <div className="flex justify-between text-xs uppercase tracking-[0.16em] font-semibold">
                  <span>Boutique Pickup</span>
                  <span className="font-mono">Free</span>
                </div>
                <p className="text-xs text-[#6E6259] mt-1">
                  Collect directly from MA AYUK Studio
                </p>
              </button>
            </div>
          </section>

          {/* Payment Arrangement Note (No On-Site Payment) */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-[#064E3B]">
                04. How Would You Like to Pay?
              </h2>
              <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#B85332]">
                Paid via WhatsApp / Rider
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PAYMENT_PREFERENCES.map((pref) => (
                <button
                  key={pref}
                  type="button"
                  onClick={() => setPaymentPref(pref)}
                  className={`p-3 text-left text-xs border transition-colors cursor-pointer ${
                    paymentPref === pref
                      ? "border-[#064E3B] bg-[#E4EDE7]/60 font-semibold text-[#1A1410]"
                      : "border-[#D4C7B4] bg-white text-[#6E6259]"
                  }`}
                >
                  {pref}
                </button>
              ))}
            </div>

            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Optional note (e.g. preferred delivery time or wholesale color mix)"
              className="w-full px-4 py-3 text-sm bg-white border border-[#D4C7B4] outline-none focus:border-[#064E3B]"
            />
          </section>

          <button
            type="submit"
            className="w-full py-4 bg-[#25D366] hover:bg-[#1EBE57] text-white text-xs uppercase tracking-[0.2em] font-semibold transition-colors rounded cursor-pointer shadow-sm"
          >
            Send Order on WhatsApp &mdash; {formatPrice(finalTotalUsd)}
          </button>
        </form>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5">
          <div className="bg-white border border-[#E2D8CA] p-5 sm:p-8 space-y-6 lg:sticky lg:top-28 rounded-lg">
            <h2 className="text-xs uppercase tracking-[0.2em] font-semibold border-b border-[#E2D8CA] pb-4">
              Order Summary
            </h2>

            <div className="space-y-4 divide-y divide-[#F0E8DC]">
              {cart.map((item) => (
                <div
                  key={`${item.product.id}-${item.size}-${item.color}`}
                  className="pt-4 first:pt-0 flex items-center gap-4"
                >
                  <div className="w-16 h-20 bg-[#FBF8F3] border border-[#E2D8CA] shrink-0 overflow-hidden">
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-full h-full object-contain p-1"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {item.product.name}
                    </p>
                    <p className="text-[11px] font-mono text-[#6E6259] uppercase mt-0.5">
                      {item.color} &middot; {item.size} &middot; Qty{" "}
                      {item.quantity}
                      {item.quantity >= WHOLESALE_MIN_QTY && " (Wholesale)"}
                    </p>
                  </div>
                  <p className="text-sm font-mono font-semibold">
                    {formatPrice(
                      getItemUnitPriceUsd(item.product.price, item.quantity) *
                        item.quantity
                    )}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-[#E2D8CA] pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-[#6E6259]">
                <span>Subtotal</span>
                <span className="font-mono">{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#B85332]">
                  <span>Promo ({promoCode})</span>
                  <span className="font-mono">-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6E6259]">
                <span>Dispatch</span>
                <span className="font-mono">
                  {shippingUsd === 0 ? "Complimentary" : formatPrice(shippingUsd)}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-[#1A1410] pt-3 border-t border-[#E2D8CA]">
                <span className="text-xs uppercase tracking-[0.18em]">
                  Estimated Total
                </span>
                <span className="font-mono text-base text-[#064E3B]">
                  {formatPrice(finalTotalUsd)}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
