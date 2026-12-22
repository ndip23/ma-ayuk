"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Product } from "@/data/products";
import {
  getItemUnitPriceUsd,
  getWhatsAppUrl,
  useStore,
  WHOLESALE_MIN_QTY,
} from "@/context/StoreContext";
import { CheckIcon, HeartIcon } from "./Icons";
import { ProductCard } from "./ProductCard";
import { SizeGuideModal } from "./SizeGuideModal";

interface ProductDetailClientProps {
  slug: string;
  initialProduct?: Product;
  initialRelated: Product[];
}

export function ProductDetailClient({
  slug,
  initialProduct,
  initialRelated,
}: ProductDetailClientProps) {
  const {
    products,
    addToCart,
    toggleWishlist,
    isWishlisted,
    formatPrice,
  } = useStore();

  const product =
    products.find((p) => p.slug === slug) ?? initialProduct ?? products[0];
  const related =
    products.filter((p) => p.id !== product.id).slice(0, 4).length > 0
      ? products.filter((p) => p.id !== product.id).slice(0, 4)
      : initialRelated;
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] ?? "M");
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name ?? "Original"
  );
  const [buyMode, setBuyMode] = useState<"retail" | "wholesale">("retail");
  const [justAdded, setJustAdded] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const saved = isWishlisted(product.id);
  const activeColorObj =
    product.colors.find((c) => c.name === selectedColor) ?? product.colors[0];
  const qtyToAdd = buyMode === "wholesale" ? WHOLESALE_MIN_QTY : 1;
  const unitPriceUsd = getItemUnitPriceUsd(product.price, qtyToAdd);

  const handleAdd = () => {
    addToCart(product, selectedSize, selectedColor, qtyToAdd);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-16">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-neutral-400 mb-8">
        <Link href="/" className="hover:text-neutral-950 transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link
          href="/#collection"
          className="hover:text-neutral-950 transition-colors"
        >
          {product.audience}
        </Link>
        <span>/</span>
        <Link
          href="/#collection"
          className="hover:text-neutral-950 transition-colors"
        >
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-neutral-950">{product.sku}</span>
      </nav>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
        {/* Left: Studio Plate with Live Color Switch */}
        <div className="lg:col-span-7 bg-white border border-[#E2D8CA] aspect-square sm:aspect-[3/4] max-h-[420px] sm:max-h-[580px] lg:max-h-[760px] w-full overflow-hidden rounded-lg">
          <img
            src={product.image}
            alt={product.name}
            style={{ filter: activeColorObj?.filterCss ?? "none" }}
            className="w-full h-full object-contain p-6 transition-all duration-500"
          />
        </div>

        {/* Right: Product Info & Actions */}
        <div className="lg:col-span-5 flex flex-col justify-center space-y-8">
          <div className="space-y-3 border-b border-neutral-200 pb-6">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-neutral-400">
                {product.category} &middot; {product.sku}
              </span>
              {product.badge && (
                <span className="text-[10px] font-mono uppercase tracking-[0.18em] px-2.5 py-1 border border-neutral-300">
                  {product.badge}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-light tracking-tight">
              {product.name}
            </h1>
            <p className="text-xl font-mono text-[#064E3B] font-bold">
              {formatPrice(unitPriceUsd)}{" "}
              {buyMode === "wholesale" && (
                <span className="text-xs font-mono text-[#B85332]">
                  / piece (Wholesale -25%)
                </span>
              )}
            </p>
          </div>

          <p className="text-sm text-neutral-600 leading-relaxed">
            {product.description}
          </p>

          {/* Retail vs Wholesale Selector */}
          <div className="grid grid-cols-2 border border-[#D4C7B4] bg-white text-xs font-mono uppercase">
            <button
              type="button"
              onClick={() => setBuyMode("retail")}
              className={`py-2.5 transition-colors cursor-pointer ${
                buyMode === "retail"
                  ? "bg-[#064E3B] text-white font-semibold"
                  : "text-[#6E6259] hover:text-[#1A1410]"
              }`}
            >
              Retail (1 Piece)
            </button>
            <button
              type="button"
              onClick={() => setBuyMode("wholesale")}
              className={`py-2.5 transition-colors cursor-pointer ${
                buyMode === "wholesale"
                  ? "bg-[#B85332] text-white font-semibold"
                  : "text-[#6E6259] hover:text-[#1A1410]"
              }`}
            >
              Wholesale (5+ pcs &bull; -25%)
            </button>
          </div>

          {/* Color Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em]">
              <span className="text-neutral-500">Color</span>
              <span className="font-mono text-neutral-950">{selectedColor}</span>
            </div>
            <div className="flex items-center gap-3">
              {product.colors.map((color) => {
                const active = selectedColor === color.name;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColor(color.name)}
                    aria-label={color.name}
                    className={`w-8 h-8 rounded-full border transition-all cursor-pointer flex items-center justify-center ${
                      active
                        ? "ring-2 ring-neutral-950 ring-offset-2 border-neutral-400"
                        : "border-neutral-300 hover:border-neutral-600"
                    }`}
                    style={{ backgroundColor: color.hex }}
                  />
                );
              })}
            </div>
          </div>

          {/* Size Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em]">
              <span className="text-neutral-500">Select Size</span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="font-mono text-[#064E3B] underline underline-offset-4 hover:text-[#B85332] cursor-pointer"
              >
                Size Guide
              </button>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
              {product.sizes.map((size) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`py-2.5 text-xs font-mono uppercase border transition-colors cursor-pointer ${
                      active
                        ? "bg-neutral-950 text-white border-neutral-950"
                        : "bg-white text-neutral-900 border-neutral-300 hover:border-neutral-950"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 py-4 px-6 bg-neutral-950 text-white text-[11px] uppercase tracking-[0.22em] font-medium hover:bg-neutral-800 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {justAdded ? (
                <>
                  <CheckIcon className="w-4 h-4" />
                  <span>Added {qtyToAdd}x to Bag</span>
                </>
              ) : (
                <span>
                  {buyMode === "wholesale"
                    ? `Add 5 pcs Wholesale — ${formatPrice(unitPriceUsd * 5)}`
                    : `Add to Bag — ${formatPrice(unitPriceUsd)}`}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
              className="px-4 border border-neutral-300 hover:border-neutral-950 transition-colors flex items-center justify-center cursor-pointer"
            >
              <HeartIcon className="w-5 h-5" filled={saved} />
            </button>
          </div>

          <a
            href={getWhatsAppUrl(
              `Hello MA AYUK! I'd like to order:\n• ${product.name}\n• Color: ${selectedColor}\n• Size: ${selectedSize}\n• Qty: ${qtyToAdd} (${buyMode})\n• Total: ${formatPrice(unitPriceUsd * qtyToAdd)}`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3.5 px-6 bg-[#25D366] hover:bg-[#1EBE57] text-white text-[11px] uppercase tracking-[0.2em] font-semibold transition-colors text-center block"
          >
            Instant Order via WhatsApp
          </a>

          {/* Fabric & Care Details */}
          <div className="border-t border-neutral-200 pt-6 space-y-4 text-xs">
            <div className="space-y-1">
              <p className="uppercase tracking-[0.18em] text-neutral-400 font-mono text-[10px]">
                Composition
              </p>
              <p className="text-neutral-700">{product.fabric}</p>
            </div>
            <div className="space-y-1">
              <p className="uppercase tracking-[0.18em] text-neutral-400 font-mono text-[10px]">
                Atelier Care
              </p>
              <p className="text-neutral-700">{product.care}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Related Pieces */}
      {related.length > 0 && (
        <section className="mt-24 pt-16 border-t border-neutral-200">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-neutral-400">
                Complete the Look
              </p>
              <h2 className="text-2xl font-light tracking-tight mt-1">
                Paired Silhouettes
              </h2>
            </div>
            <Link
              href="/#collection"
              className="text-[11px] uppercase tracking-[0.18em] underline underline-offset-4"
            >
              View All
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
      />
    </div>
  );
}
