"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Product } from "@/data/products";
import {
  getItemUnitPriceUsd,
  getWholesaleDiscountRate,
  useStore,
} from "@/context/StoreContext";
import { CheckIcon, HeartIcon, MinusIcon, PlusIcon } from "./Icons";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted, formatPrice } = useStore();
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] ?? "M");
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name ?? "Original"
  );
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [cardTilt, setCardTilt] = useState({ x: 0, y: 0 });
  const saved = isWishlisted(product.id);

  const handleCardMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setCardTilt({ x: -py * 8, y: px * 10 });
  };

  const resetCardTilt = () => setCardTilt({ x: 0, y: 0 });

  const activeColorObj =
    product.colors.find((c) => c.name === selectedColor) ?? product.colors[0];

  const discountRate = getWholesaleDiscountRate(qty);
  const discountPct = Math.round(discountRate * 100);
  const unitPriceUsd = getItemUnitPriceUsd(product.price, qty);

  const handleAdd = () => {
    addToCart(product, selectedSize, selectedColor, qty);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      onMouseMove={handleCardMove}
      onMouseLeave={resetCardTilt}
      style={{
        transform: `perspective(1000px) rotateX(${cardTilt.x}deg) rotateY(${cardTilt.y}deg)`,
      }}
      className="group flex flex-col bg-white border border-[#E2D8CA] rounded-lg overflow-hidden hover:border-[#1B6B2F] hover:shadow-xl transition-all duration-200 ease-out animate-fade-up preserve-3d"
    >
      {/* Product Image with Live Color Filter & 3D Pop */}
      <div className="relative aspect-[4/4] bg-white overflow-hidden border-b border-[#F0E8DC] preserve-3d">
        <Link href={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={product.image}
            alt={product.name}
            style={{
              filter: activeColorObj?.filterCss ?? "none",
              transform: "translateZ(20px)",
            }}
            className="w-full h-full object-contain p-4 transition-all duration-500 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <span
            className={`text-white text-[10px] font-mono uppercase tracking-[0.12em] px-2.5 py-0.5 rounded font-semibold ${
              discountPct > 0 ? "bg-[#B85332]" : "bg-[#1B6B2F]"
            }`}
          >
            {discountPct > 0
              ? `WHOLESALE -${discountPct}%`
              : (product.badge ?? "IN STOCK")}
          </span>

          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            className="pointer-events-auto p-1.5 bg-white hover:bg-[#F3ECE1] text-[#1A1410] border border-[#E2D8CA] rounded-full transition-colors cursor-pointer"
            aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
          >
            <HeartIcon className="w-4 h-4" filled={saved} />
          </button>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.12em] text-[#6E6259]">
            <span>
              {product.audience} &bull; {product.category}
            </span>
            <span className="text-[#D97706] font-semibold">&#9733; 4.9</span>
          </div>

          <Link
            href={`/product/${product.slug}`}
            className="block text-sm font-semibold text-[#1A1410] hover:text-[#1B6B2F] transition-colors line-clamp-1"
          >
            {product.name}
          </Link>

          <div className="flex items-baseline gap-2 pt-0.5">
            <span className="text-base font-bold font-mono text-[#1B6B2F]">
              {formatPrice(unitPriceUsd)}
            </span>
            <span className="text-[11px] font-mono text-[#6E6259]">/pc</span>
            {discountPct > 0 && (
              <span className="text-xs font-mono text-[#8C7A6B] line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>
        </div>

        {/* Interactive Color Swatches + Sizes + Quantity Price-Drop */}
        <div className="space-y-2.5 pt-2 border-t border-[#F0E8DC]">
          {/* Color Swatches */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {product.colors.map((c) => {
                const active = selectedColor === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    title={c.name}
                    aria-label={`Select color ${c.name}`}
                    className={`w-5 h-5 rounded-full border transition-all cursor-pointer ${
                      active
                        ? "ring-2 ring-[#1B6B2F] ring-offset-1 border-[#1A1410] scale-110"
                        : "border-[#D4C7B4] hover:scale-110"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                );
              })}
            </div>
            <span className="text-[10px] font-mono text-[#6E6259] truncate">
              {selectedColor}
            </span>
          </div>

          {/* Size Pills */}
          <div className="flex flex-wrap gap-1">
            {product.sizes.slice(0, 5).map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                className={`px-2 py-1 text-[10px] font-mono uppercase rounded border transition-colors cursor-pointer ${
                  selectedSize === size
                    ? "bg-[#1B6B2F] text-white border-[#1B6B2F]"
                    : "bg-[#FBF8F3] text-[#1A1410] border-[#E2D8CA] hover:border-[#1B6B2F]"
                }`}
              >
                {size}
              </button>
            ))}
          </div>

          {/* Automatic Tiered Wholesale Quantity Selector */}
          <div className="space-y-1.5 bg-[#F5F1EB] p-2 rounded">
            <div className="flex items-center justify-between text-[10px] font-mono text-[#4A453E]">
              <span>Qty (auto-drops at 5, 10, 20):</span>
            </div>
            <div className="flex items-center justify-between gap-1.5">
              <div className="inline-flex items-center border border-[#D4C7B4] bg-white rounded">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-1 text-[#1A1410] hover:bg-[#F3ECE1] cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <MinusIcon className="w-3 h-3" />
                </button>
                <span className="px-2.5 text-xs font-mono font-semibold">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="p-1 text-[#1A1410] hover:bg-[#F3ECE1] cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <PlusIcon className="w-3 h-3" />
                </button>
              </div>

              <div className="flex gap-1">
                {[5, 10, 20].map((pack) => (
                  <button
                    key={pack}
                    type="button"
                    onClick={() => setQty(pack)}
                    className={`px-1.5 py-1 text-[10px] font-mono rounded border cursor-pointer ${
                      qty === pack
                        ? "bg-[#B85332] text-white border-[#B85332]"
                        : "bg-white text-[#1A1410] border-[#D4C7B4] hover:border-[#1B6B2F]"
                    }`}
                  >
                    {pack}+
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Add Button */}
          <button
            type="button"
            onClick={handleAdd}
            className={`w-full py-2.5 rounded-lg text-[11px] uppercase tracking-[0.14em] font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
              justAdded
                ? "bg-[#1A1410] text-[#C59B43]"
                : "bg-[#1B6B2F] text-white hover:bg-[#064E3B]"
            }`}
          >
            {justAdded ? (
              <>
                <CheckIcon className="w-3.5 h-3.5" />
                <span>
                  Added {qty}x ({selectedColor})
                </span>
              </>
            ) : (
              <span>
                Add {qty} {qty === 1 ? "pc" : "pcs"} &bull;{" "}
                {formatPrice(unitPriceUsd * qty)}
              </span>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
