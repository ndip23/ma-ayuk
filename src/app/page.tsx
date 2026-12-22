"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AUDIENCES, CATEGORIES } from "@/data/products";
import { SortOption, useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";
import { HeroCarousel } from "@/components/HeroCarousel";
import { ArrowRightIcon, CheckIcon } from "@/components/Icons";

const QUICK_DEPARTMENTS = [
  {
    title: "Women",
    subtitle: "Dresses & Blazers",
    audience: "Women" as const,
    category: "All" as const,
  },
  {
    title: "Men",
    subtitle: "Tunics & Shoes",
    audience: "Men" as const,
    category: "All" as const,
  },
  {
    title: "Children",
    subtitle: "Kids Dresses & Kicks",
    audience: "Children" as const,
    category: "All" as const,
  },
  {
    title: "Dresses",
    subtitle: "Adire & Ankara",
    audience: "All" as const,
    category: "Dresses" as const,
  },
  {
    title: "Shoes",
    subtitle: "Leather & Sneakers",
    audience: "All" as const,
    category: "Shoes" as const,
  },
];

export default function HomePage() {
  const {
    products,
    activeAudience,
    setActiveAudience,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
  } = useStore();

  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const filterKey = `${activeAudience}|${activeCategory}|${searchQuery}|${sortBy}`;
  const [pageState, setPageState] = useState({ key: filterKey, page: 1 });
  const currentPage = pageState.key === filterKey ? pageState.page : 1;
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesAudience =
        activeAudience === "All" || p.audience === activeAudience;
      const matchesCategory =
        activeCategory === "All" || p.category === activeCategory;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.audience.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      return matchesAudience && matchesCategory && matchesQuery;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, activeAudience, activeCategory, searchQuery, sortBy]);

  const perPage = isMobile ? 4 : 8;
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / perPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * perPage;
  const paginatedProducts = filteredProducts.slice(startIdx, startIdx + perPage);

  const goToPage = (page: number) => {
    const clamped = Math.max(1, Math.min(totalPages, page));
    setPageState({ key: filterKey, page: clamped });
    const el = document.getElementById("collection");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <div className="bg-[#FBF8F3] text-[#1A1410]">
      {/* Animated Hero Carousel */}
      <HeroCarousel />

      {/* Woven Geometric Divider Band */}
      <div className="african-weave-band h-3 w-full" />

      {/* Quick Department & Category Strip */}
      <section className="border-b border-[#E2D8CA] bg-[#E2D8CA]">
        <div className="max-w-[1440px] mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-px">
          {QUICK_DEPARTMENTS.map((dept, idx) => {
            const isSelected =
              activeAudience === dept.audience &&
              activeCategory === dept.category;
            return (
              <a
                key={dept.title}
                href="#collection"
                onClick={() => {
                  setActiveAudience(dept.audience);
                  setActiveCategory(dept.category);
                }}
                className={`px-4 sm:px-5 py-4 flex items-center justify-between transition-colors ${
                  idx === QUICK_DEPARTMENTS.length - 1
                    ? "col-span-2 sm:col-span-1"
                    : ""
                } ${
                  isSelected
                    ? "bg-[#B85332] text-white"
                    : "bg-white hover:bg-[#FBF8F3] text-[#1A1410]"
                }`}
              >
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide">
                    {dept.title}
                  </p>
                  <p
                    className={`text-[11px] font-mono mt-0.5 ${
                      isSelected ? "text-[#FDE68A]" : "text-[#6E6259]"
                    }`}
                  >
                    {dept.subtitle}
                  </p>
                </div>
                <ArrowRightIcon className="w-4 h-4 shrink-0" />
              </a>
            );
          })}
        </div>
      </section>

      {/* Collection Filter & Product Grid */}
      <section
        id="collection"
        className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-14"
      >
        <div className="space-y-5 pb-6 border-b border-[#E2D8CA]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#B85332] font-semibold">
                Shop All &bull; {filteredProducts.length} Styles Ready to Ship
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight mt-1">
                Popular Styles &amp; New Arrivals
              </h2>
            </div>

            {/* Department (Women / Men / Children) + Sort */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full md:w-auto">
              <div className="grid grid-cols-4 sm:inline-flex border border-[#D4C7B4] bg-white w-full sm:w-auto">
                {AUDIENCES.map((audience) => {
                  const active = activeAudience === audience;
                  return (
                    <button
                      key={audience}
                      type="button"
                      onClick={() => setActiveAudience(audience)}
                      className={`px-2 sm:px-3.5 py-2 text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.16em] font-semibold transition-colors cursor-pointer ${
                        active
                          ? "bg-[#1A1410] text-white"
                          : "bg-white text-[#6E6259] hover:text-[#1A1410]"
                      }`}
                    >
                      {audience}
                    </button>
                  );
                })}
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort products"
                className="w-full sm:w-auto px-3 py-2 text-[11px] font-mono uppercase tracking-[0.14em] border border-[#D4C7B4] bg-white text-[#1A1410] outline-none focus:border-[#1A1410] cursor-pointer"
              >
                <option value="featured">Sort: Popular</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Product Category Tabs (Dresses, Shoes, Outerwear, etc.) */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`px-3.5 py-1.5 text-[11px] uppercase tracking-[0.16em] font-medium border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#B85332] text-white border-[#B85332]"
                      : "bg-white text-[#1A1410] border-[#E2D8CA] hover:border-[#B85332]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Search Indicator */}
        {searchQuery.trim() !== "" && (
          <div className="py-4 flex items-center justify-between border-b border-[#E2D8CA] text-xs">
            <span className="text-[#6E6259]">
              Showing {filteredProducts.length} result(s) for{" "}
              <span className="font-mono text-[#1A1410]">
                &ldquo;{searchQuery}&rdquo;
              </span>
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="uppercase tracking-[0.16em] text-[11px] text-[#B85332] underline underline-offset-4 cursor-pointer"
            >
              Reset Search
            </button>
          </div>
        )}

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <p className="text-sm text-[#6E6259]">
              No items matched this filter. Try another category or clear filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveAudience("All");
                setActiveCategory("All");
                setSearchQuery("");
              }}
              className="px-6 py-2.5 bg-[#1A1410] text-white text-[11px] uppercase tracking-[0.2em] cursor-pointer"
            >
              Show All Products
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-8">
              {paginatedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-10 pt-6 border-t border-[#E2D8CA] flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs font-mono text-[#6E6259]">
                  Showing {startIdx + 1}&ndash;
                  {Math.min(startIdx + perPage, filteredProducts.length)} of{" "}
                  {filteredProducts.length} styles
                </p>

                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => goToPage(safePage - 1)}
                    disabled={safePage === 1}
                    className="px-3.5 py-2 text-xs font-mono uppercase border border-[#D4C7B4] bg-white text-[#1A1410] rounded hover:border-[#064E3B] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Prev
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => goToPage(pageNum)}
                        className={`w-9 h-9 text-xs font-mono rounded border transition-colors cursor-pointer ${
                          pageNum === safePage
                            ? "bg-[#064E3B] text-white border-[#064E3B] font-semibold"
                            : "bg-white text-[#1A1410] border-[#D4C7B4] hover:border-[#064E3B]"
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    onClick={() => goToPage(safePage + 1)}
                    disabled={safePage === totalPages}
                    className="px-3.5 py-2 text-xs font-mono uppercase border border-[#D4C7B4] bg-white text-[#1A1410] rounded hover:border-[#064E3B] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* Why Shop MA AYUK Strip */}
      <section
        id="philosophy"
        className="bg-white border-t border-b border-[#E2D8CA] py-12"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-1.5">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#B85332] font-semibold">
              01 / Mobile Money Ready
            </p>
            <h3 className="text-sm font-semibold">
              MTN MoMo, Orange Money &amp; M-Pesa
            </h3>
            <p className="text-xs text-[#6E6259] leading-relaxed">
              Instant mobile checkout plus Visa, Mastercard, Verve &amp; Pay on
              Delivery.
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#B85332] font-semibold">
              02 / Fast City Riders
            </p>
            <h3 className="text-sm font-semibold">
              Same-Day &amp; Regional Dispatch
            </h3>
            <p className="text-xs text-[#6E6259] leading-relaxed">
              Quick delivery in Douala, Yaound&eacute;, Lagos, Accra, and
              Nairobi.
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#B85332] font-semibold">
              03 / Whole Family
            </p>
            <h3 className="text-sm font-semibold">
              Women, Men &amp; Children
            </h3>
            <p className="text-xs text-[#6E6259] leading-relaxed">
              Dresses, handcrafted leather shoes, tailoring, and kids&apos;
              outfits in one place.
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#B85332] font-semibold">
              04 / WhatsApp Support
            </p>
            <h3 className="text-sm font-semibold">Order Directly on Chat</h3>
            <p className="text-xs text-[#6E6259] leading-relaxed">
              Send your bag straight to our WhatsApp stylist for sizing help or
              custom orders.
            </p>
          </div>
        </div>
      </section>

      {/* Verified Customer Reviews */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 border-b border-[#E2D8CA]">
        <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
          <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#B85332] font-semibold">
            4.9 / 5.0 &middot; Verified Shoppers
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight">
            Loved Across Cameroon &amp; Nigeria
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-[#E2D8CA] rounded-lg p-6 space-y-3">
            <p className="text-[#D97706] text-sm tracking-widest">&#9733;&#9733;&#9733;&#9733;&#9733;</p>
            <p className="text-sm text-[#1A1410] leading-relaxed">
              &ldquo;Ordered 10 pieces of the Sculpted Corset Midi Dress for my
              boutique in Bonapriso. The wholesale discount applied
              automatically and delivery arrived the same afternoon.&rdquo;
            </p>
            <p className="text-[11px] font-mono uppercase text-[#6E6259] pt-1">
              Clarisse N. &middot; Douala, Cameroon
            </p>
          </div>

          <div className="bg-white border border-[#E2D8CA] rounded-lg p-6 space-y-3">
            <p className="text-[#D97706] text-sm tracking-widest">&#9733;&#9733;&#9733;&#9733;&#9733;</p>
            <p className="text-sm text-[#1A1410] leading-relaxed">
              &ldquo;Being able to switch between FCFA and Naira with live
              rates and send my order straight to WhatsApp made buying gifts for
              my wife and kids effortless.&rdquo;
            </p>
            <p className="text-[11px] font-mono uppercase text-[#6E6259] pt-1">
              Tunde A. &middot; Lekki, Lagos
            </p>
          </div>

          <div className="bg-white border border-[#E2D8CA] rounded-lg p-6 space-y-3">
            <p className="text-[#D97706] text-sm tracking-widest">&#9733;&#9733;&#9733;&#9733;&#9733;</p>
            <p className="text-sm text-[#1A1410] leading-relaxed">
              &ldquo;The Gold Metallic Heels and Junior Party Frock looked
              even better in person. Super responsive sizing help on WhatsApp
              before dispatch.&rdquo;
            </p>
            <p className="text-[11px] font-mono uppercase text-[#6E6259] pt-1">
              Blandine M. &middot; Bastos, Yaound&eacute;
            </p>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 text-center">
        <div className="max-w-md mx-auto space-y-4">
          <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#B85332] font-semibold">
            Get 10% Off Your First Order
          </p>
          <h2 className="font-serif text-2xl font-semibold tracking-tight">
            Join the MA AYUK VIP List
          </h2>
          {subscribed ? (
            <div className="inline-flex items-center gap-2 px-5 py-3 bg-[#F3ECE1] border border-[#E2D8CA] text-xs uppercase tracking-[0.18em]">
              <CheckIcon className="w-4 h-4 text-[#B85332]" />
              <span>Subscribed! Use code AYUK10 at checkout</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="flex flex-col sm:flex-row gap-2 pt-1"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email or WhatsApp"
                className="flex-1 px-4 py-3 text-sm bg-white border border-[#D4C7B4] outline-none focus:border-[#1A1410] placeholder:text-[#8C7A6B]"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-[#B85332] text-white text-[11px] uppercase tracking-[0.2em] font-semibold hover:bg-[#1A1410] transition-colors cursor-pointer"
              >
                Join Now
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
