"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Audience, Category } from "@/data/products";
import {
  CurrencyCode,
  DEFAULT_CURRENCIES,
  useStore,
} from "@/context/StoreContext";
import { BagIcon, CloseIcon, HeartIcon, SearchIcon } from "./Icons";

interface NavItem {
  label: string;
  audience: Audience;
  category: Category;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Women", audience: "Women", category: "All" },
  { label: "Men", audience: "Men", category: "All" },
  { label: "Children", audience: "Children", category: "All" },
  { label: "Dresses", audience: "All", category: "Dresses" },
  { label: "Shoes", audience: "All", category: "Shoes" },
];

export function Header() {
  const {
    itemCount,
    wishlist,
    setIsCartOpen,
    setIsWishlistOpen,
    currency,
    setCurrency,
    isLiveRates,
    activeAudience,
    setActiveAudience,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
  } = useStore();

  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const handleNavClick = (item: NavItem) => {
    setActiveAudience(item.audience);
    setActiveCategory(item.category);
    setMobileMenuOpen(false);
    if (pathname !== "/") {
      router.push("/#collection");
    } else {
      const el = document.getElementById("collection");
      el?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const resetAllFilters = () => {
    setActiveAudience("All");
    setActiveCategory("All");
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FBF8F3]/95 backdrop-blur-md border-b border-[#E2D8CA]">
      {/* Announcement Strip with Forest Emerald Theme */}
      <div className="bg-[#064E3B] text-[#FBF8F3] text-[10px] tracking-[0.16em] uppercase py-2.5 px-4 text-center font-mono border-b border-[#C59B43]/30">
        Retail &amp; Wholesale (5+ pcs -15% to -35%) &middot; Order via WhatsApp &middot;{" "}
        <span className="text-[#C59B43]">
          {isLiveRates ? "Live FCFA / NGN Rates" : "FCFA & NGN"}
        </span>
      </div>

      {/* Main Nav */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Mobile Menu + Desktop Department/Category Links */}
        <div className="flex items-center gap-3 sm:gap-5 flex-1 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden text-[11px] uppercase tracking-[0.16em] font-semibold text-[#1A1410] px-2 py-1.5 border border-[#E2D8CA] bg-white rounded"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? "Close" : "Menu"}
          </button>

          <nav className="hidden lg:flex items-center gap-5">
            {NAV_ITEMS.map((item) => {
              const isActive =
                pathname === "/" &&
                activeAudience === item.audience &&
                activeCategory === item.category;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`text-[11px] uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                    isActive
                      ? "text-[#B85332] font-semibold underline underline-offset-8 decoration-2"
                      : "text-[#6E6259] hover:text-[#1A1410]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Center: Brand Wordmark */}
        <Link
          href="/"
          onClick={resetAllFilters}
          className="font-serif text-lg sm:text-2xl font-semibold tracking-[0.18em] sm:tracking-[0.24em] uppercase text-[#1A1410] whitespace-nowrap shrink-0"
        >
          MA AYUK
        </Link>

        {/* Right: Currency, Search, Wishlist, Bag */}
        <div className="flex items-center justify-end gap-2 sm:gap-4 flex-1 min-w-0">
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            aria-label="Select currency"
            className="max-w-[82px] sm:max-w-[175px] truncate text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.08em] sm:tracking-[0.12em] border border-[#D4C7B4] bg-white px-1.5 sm:px-2.5 py-1.5 text-[#1A1410] rounded outline-none focus:border-[#B85332] cursor-pointer"
          >
            {Object.values(DEFAULT_CURRENCIES).map((c) => (
              <option key={c.code} value={c.code}>
                {c.label} ({c.code}) &mdash; {c.country}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              setSearchOpen((v) => !v);
              if (pathname !== "/") {
                router.push("/#collection");
              }
            }}
            className="flex items-center gap-1.5 text-neutral-800 hover:text-neutral-500 transition-colors cursor-pointer p-1"
            aria-label="Search catalog"
          >
            <SearchIcon className="w-[18px] h-[18px]" />
            <span className="hidden md:inline text-[11px] uppercase tracking-[0.18em]">
              Search
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsWishlistOpen(true)}
            className="flex relative items-center gap-1 text-neutral-800 hover:text-[#B85332] transition-colors p-1 cursor-pointer"
            aria-label="Open saved items"
            title="Saved items"
          >
            <HeartIcon
              className="w-[18px] h-[18px]"
              filled={wishlist.length > 0}
            />
            {wishlist.length > 0 && (
              <span className="text-[10px] font-mono text-[#B85332] font-semibold">
                ({wishlist.length})
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-1.5 text-[#1A1410] hover:text-[#B85332] transition-colors cursor-pointer p-1 shrink-0"
            aria-label="Open shopping bag"
          >
            <BagIcon className="w-[18px] h-[18px]" />
            <span className="text-[11px] uppercase tracking-[0.14em] font-semibold">
              <span className="hidden sm:inline">Bag </span>({itemCount})
            </span>
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-neutral-200 bg-white px-4 sm:px-8 py-3">
          <div className="max-w-[1440px] mx-auto flex items-center gap-3">
            <SearchIcon className="w-4 h-4 text-neutral-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search women, men, children, dresses, shoes..."
              autoFocus
              className="w-full text-sm bg-transparent outline-none placeholder:text-neutral-400 text-neutral-950"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-[11px] uppercase tracking-[0.16em] text-neutral-500 hover:text-neutral-950 cursor-pointer"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="p-1 text-neutral-500 hover:text-neutral-950 cursor-pointer"
              aria-label="Close search"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-neutral-200 bg-white px-4 py-6 flex flex-col gap-4">
          <button
            type="button"
            onClick={() =>
              handleNavClick({ label: "All", audience: "All", category: "All" })
            }
            className={`text-left text-xs uppercase tracking-[0.2em] py-1 ${
              activeAudience === "All" && activeCategory === "All"
                ? "text-neutral-950 font-semibold"
                : "text-neutral-500"
            }`}
          >
            All Collection
          </button>
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeAudience === item.audience &&
              activeCategory === item.category;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item)}
                className={`text-left text-xs uppercase tracking-[0.2em] py-1 ${
                  isActive ? "text-neutral-950 font-semibold" : "text-neutral-500"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
