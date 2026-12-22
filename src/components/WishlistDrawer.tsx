"use client";

import React from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { CloseIcon } from "./Icons";

export function WishlistDrawer() {
  const {
    products,
    wishlist,
    isWishlistOpen,
    setIsWishlistOpen,
    toggleWishlist,
    addToCart,
    formatPrice,
  } = useStore();

  if (!isWishlistOpen) return null;

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#1A1410]/45 backdrop-blur-[2px]"
        onClick={() => setIsWishlistOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-[#FBF8F3] h-full flex flex-col border-l border-[#E2D8CA] shadow-2xl">
        <div className="px-6 py-5 border-b border-[#E2D8CA] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-lg font-medium text-[#1A1410]">
              Saved Items
            </h2>
            <p className="text-[11px] font-mono text-[#6E6259] mt-0.5">
              {savedProducts.length} Item(s) Saved
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsWishlistOpen(false)}
            className="p-1.5 text-[#6E6259] hover:text-[#1A1410] transition-colors cursor-pointer"
            aria-label="Close saved items"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 divide-y divide-[#E2D8CA]">
          {savedProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-4">
              <p className="text-xs uppercase tracking-[0.2em] text-[#8C7A6B]">
                No saved items yet
              </p>
              <p className="text-sm text-[#6E6259] max-w-xs">
                Tap the heart icon on any dress, shoe, or outfit to save it for
                later.
              </p>
              <button
                type="button"
                onClick={() => setIsWishlistOpen(false)}
                className="px-6 py-3 bg-[#1B6B2F] text-white text-[11px] uppercase tracking-[0.2em] rounded cursor-pointer"
              >
                Browse Store
              </button>
            </div>
          ) : (
            savedProducts.map((product) => (
              <div key={product.id} className="py-5 flex gap-4">
                <Link
                  href={`/product/${product.slug}`}
                  onClick={() => setIsWishlistOpen(false)}
                  className="w-20 h-24 bg-white border border-[#E2D8CA] shrink-0 overflow-hidden"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-contain p-1.5"
                  />
                </Link>

                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <Link
                      href={`/product/${product.slug}`}
                      onClick={() => setIsWishlistOpen(false)}
                      className="text-sm font-semibold text-[#1A1410] hover:text-[#1B6B2F] block truncate"
                    >
                      {product.name}
                    </Link>
                    <p className="text-xs font-mono font-bold text-[#064E3B] mt-1">
                      {formatPrice(product.price)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(
                          product,
                          product.sizes[0] ?? "M",
                          product.colors[0]?.name ?? "Original",
                          1
                        );
                        setIsWishlistOpen(false);
                      }}
                      className="px-3 py-1.5 bg-[#1B6B2F] hover:bg-[#064E3B] text-white text-[10px] uppercase tracking-[0.16em] font-semibold rounded cursor-pointer"
                    >
                      Move to Bag
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      className="text-[11px] uppercase tracking-[0.14em] text-[#8C7A6B] hover:text-[#B85332] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
