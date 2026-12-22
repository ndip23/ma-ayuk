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
import { ArrowRightIcon, CloseIcon, MinusIcon, PlusIcon } from "./Icons";

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
    discount,
    total,
    promoCode,
    applyPromoCode,
    clearPromoCode,
    formatPrice,
  } = useStore();

  const [codeInput, setCodeInput] = useState("");
  const [promoError, setPromoError] = useState(false);

  if (!isCartOpen) return null;

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_USD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_USD) * 100);
  const shippingUsd = remainingForFreeShipping === 0 ? 0 : EXPRESS_SHIPPING_USD;

  const whatsappMessage =
    `Hello MA AYUK! I would like to order:\n` +
    cart
      .map(
        (i) =>
          `- ${i.product.name} (${i.color}, Size ${i.size}) x${i.quantity} = ${formatPrice(
            getItemUnitPriceUsd(i.product.price, i.quantity) * i.quantity
          )}`
      )
      .join("\n") +
    `\nEstimated Total: ${formatPrice(total + shippingUsd)}`;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = applyPromoCode(codeInput);
    if (ok) {
      setPromoError(false);
      setCodeInput("");
    } else {
      setPromoError(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#1A1410]/45 backdrop-blur-[2px] transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-md bg-[#FBF8F3] h-full flex flex-col border-l border-[#E2D8CA] shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E2D8CA] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-lg font-medium text-[#1A1410]">
              Your Shopping Bag
            </h2>
            <p className="text-[11px] font-mono text-[#6E6259] mt-0.5">
              {cart.reduce((s, i) => s + i.quantity, 0)} Item(s)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="p-1.5 text-[#6E6259] hover:text-[#1A1410] transition-colors cursor-pointer"
            aria-label="Close shopping bag"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        <div className="px-6 py-3.5 bg-[#F3ECE1] border-b border-[#E2D8CA]">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#1A1410] mb-2">
            {remainingForFreeShipping === 0
              ? "Complimentary Express Dispatch Unlocked"
              : `Add ${formatPrice(remainingForFreeShipping)} more for free express dispatch`}
          </p>
          <div className="w-full h-[3px] bg-[#E2D8CA] overflow-hidden">
            <div
              className="h-full bg-[#B85332] transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 divide-y divide-[#E2D8CA]">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-4">
              <p className="text-xs uppercase tracking-[0.2em] text-[#8C7A6B]">
                Your bag is empty
              </p>
              <p className="text-sm text-[#6E6259] max-w-xs">
                Explore women&apos;s, men&apos;s, and children&apos;s dresses,
                shoes, tailoring, and heritage essentials.
              </p>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="px-6 py-3 bg-[#1A1410] text-[#FBF8F3] text-[11px] uppercase tracking-[0.2em] hover:bg-[#B85332] transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.product.id}-${item.size}-${item.color}`}
                className="py-5 flex gap-4"
              >
                <Link
                  href={`/product/${item.product.slug}`}
                  onClick={() => setIsCartOpen(false)}
                  className="w-20 h-28 bg-[#F6F0E6] border border-[#E2D8CA] shrink-0 overflow-hidden"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/product/${item.product.slug}`}
                        onClick={() => setIsCartOpen(false)}
                        className="text-sm font-medium text-[#1A1410] hover:text-[#B85332] block truncate"
                      >
                        {item.product.name}
                      </Link>
                      <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#6E6259] mt-1">
                        {item.color} &middot; Size {item.size}
                        {item.quantity >= WHOLESALE_MIN_QTY && (
                          <span className="ml-2 bg-[#B85332] text-white px-1.5 py-0.5 text-[9px]">
                            WHOLESALE -25%
                          </span>
                        )}
                      </p>
                    </div>
                    <p className="text-sm font-mono text-[#1A1410] shrink-0">
                      {formatPrice(
                        getItemUnitPriceUsd(item.product.price, item.quantity) *
                          item.quantity
                      )}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3">
                    <div className="inline-flex items-center border border-[#D4C7B4] bg-white">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.product.id,
                            item.size,
                            item.color,
                            item.quantity - 1
                          )
                        }
                        className="p-1.5 text-[#1A1410] hover:bg-[#F3ECE1] cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <MinusIcon className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-mono">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.product.id,
                            item.size,
                            item.color,
                            item.quantity + 1
                          )
                        }
                        className="p-1.5 text-[#1A1410] hover:bg-[#F3ECE1] cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <PlusIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        removeFromCart(item.product.id, item.size, item.color)
                      }
                      className="text-[11px] uppercase tracking-[0.16em] text-[#8C7A6B] hover:text-[#B85332] transition-colors cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Summary & Checkout / WhatsApp CTA */}
        {cart.length > 0 && (
          <div className="border-t border-[#E2D8CA] p-6 bg-white space-y-4">
            {promoCode ? (
              <div className="flex items-center justify-between bg-[#F3ECE1] px-3 py-2 border border-[#E2D8CA]">
                <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#1A1410]">
                  Promo Applied: {promoCode} (-10%)
                </span>
                <button
                  type="button"
                  onClick={clearPromoCode}
                  className="text-[10px] uppercase tracking-[0.16em] text-[#6E6259] hover:text-[#1A1410] cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="Promo code (try AYUK10)"
                  className="flex-1 px-3 py-2 text-xs border border-[#D4C7B4] outline-none focus:border-[#1A1410] placeholder:text-[#8C7A6B]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 border border-[#1A1410] text-[11px] uppercase tracking-[0.18em] hover:bg-[#1A1410] hover:text-white transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </form>
            )}
            {promoError && (
              <p className="text-[11px] text-[#B85332]">
                Invalid code. Try{" "}
                <span className="font-mono font-semibold">AYUK10</span> for 10%
                off.
              </p>
            )}

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#6E6259]">
                <span>Subtotal</span>
                <span className="font-mono">{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#B85332]">
                  <span>Discount (10%)</span>
                  <span className="font-mono">-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6E6259]">
                <span>Dispatch</span>
                <span className="font-mono">
                  {shippingUsd === 0 ? "Complimentary" : formatPrice(shippingUsd)}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-[#1A1410] pt-2 border-t border-[#E2D8CA]">
                <span className="uppercase text-xs tracking-[0.18em]">
                  Estimated Total
                </span>
                <span className="font-mono">
                  {formatPrice(total + shippingUsd)}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <Link
                href="/checkout"
                onClick={() => setIsCartOpen(false)}
                className="w-full py-3.5 px-6 bg-[#1A1410] text-[#FBF8F3] text-[11px] uppercase tracking-[0.22em] font-medium flex items-center justify-center gap-2 hover:bg-[#B85332] transition-colors"
              >
                <span>Proceed to Order Details</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
              <a
                href={getWhatsAppUrl(whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-6 bg-[#25D366] text-white text-[11px] uppercase tracking-[0.2em] font-semibold flex items-center justify-center hover:bg-[#1EBE57] transition-colors"
              >
                Quick Order on WhatsApp
              </a>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
