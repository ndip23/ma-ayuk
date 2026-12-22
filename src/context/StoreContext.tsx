"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Audience, Category, Product, PRODUCTS } from "@/data/products";

export interface CartItem {
  product: Product;
  size: string;
  color: string;
  quantity: number;
}

export type SortOption = "featured" | "price-asc" | "price-desc";

export type CurrencyCode = "XAF" | "NGN";

// Replace with your sister's WhatsApp number (country code + digits, no + or spaces)
export const WHATSAPP_NUMBER = "237600000000";

export function getWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const DEFAULT_CURRENCIES: Record<
  CurrencyCode,
  { code: CurrencyCode; label: string; country: string; rateFromUsd: number }
> = {
  XAF: {
    code: "XAF",
    label: "FCFA",
    country: "Cameroon / CEMAC",
    rateFromUsd: 600,
  },
  NGN: {
    code: "NGN",
    label: "₦",
    country: "Nigeria",
    rateFromUsd: 1550,
  },
};

export const FREE_SHIPPING_USD = 150;
export const EXPRESS_SHIPPING_USD = 12;
export const WHOLESALE_MIN_QTY = 5;

export function getWholesaleDiscountRate(quantity: number): number {
  if (quantity >= 20) return 0.35;
  if (quantity >= 10) return 0.25;
  if (quantity >= 5) return 0.15;
  return 0;
}

export function getItemUnitPriceUsd(price: number, quantity: number): number {
  const rate = getWholesaleDiscountRate(quantity);
  return Math.round(price * (1 - rate));
}

export function formatAmount(
  amountUsd: number,
  currency: CurrencyCode,
  rates: Record<CurrencyCode, number>
): string {
  const cfg = DEFAULT_CURRENCIES[currency];
  const rate = rates[currency] ?? cfg.rateFromUsd;
  const converted = Math.round(amountUsd * rate);
  const formatted = converted.toLocaleString("en-US");
  if (currency === "XAF") {
    return `${formatted} FCFA`;
  }
  return `${cfg.label}${formatted}`;
}

export type NewProductInput = Omit<Product, "id" | "slug" | "sku">;

interface StoreContextValue {
  products: Product[];
  dbSource: "mongodb" | "local-fallback";
  addProduct: (input: NewProductInput) => Promise<Product>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  resetCatalog: () => Promise<void>;
  cart: CartItem[];
  wishlist: string[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isWishlistOpen: boolean;
  setIsWishlistOpen: (open: boolean) => void;
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  rates: Record<CurrencyCode, number>;
  isLiveRates: boolean;
  formatPrice: (amountUsd: number) => string;
  activeAudience: Audience;
  setActiveAudience: (audience: Audience) => void;
  activeCategory: Category;
  setActiveCategory: (category: Category) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortBy: SortOption;
  setSortBy: (sort: SortOption) => void;
  promoCode: string | null;
  applyPromoCode: (code: string) => boolean;
  clearPromoCode: () => void;
  addToCart: (
    product: Product,
    size: string,
    color: string,
    quantity?: number
  ) => void;
  removeFromCart: (productId: string, size: string, color: string) => void;
  updateQuantity: (
    productId: string,
    size: string,
    color: string,
    quantity: number
  ) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  itemCount: number;
  subtotal: number;
  discount: number;
  total: number;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const STORAGE_KEY = "ma_ayuk_store_v3";
const CATALOG_STORAGE_KEY = "ma_ayuk_catalog_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [dbSource, setDbSource] = useState<"mongodb" | "local-fallback">(
    "local-fallback"
  );
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [currency, setCurrency] = useState<CurrencyCode>("XAF");
  const [rates, setRates] = useState<Record<CurrencyCode, number>>({
    XAF: DEFAULT_CURRENCIES.XAF.rateFromUsd,
    NGN: DEFAULT_CURRENCIES.NGN.rateFromUsd,
  });
  const [isLiveRates, setIsLiveRates] = useState(false);
  const [activeAudience, setActiveAudience] = useState<Audience>("All");
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate persisted cart, wishlist, promo, currency, and custom catalog
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const rawCatalog = window.localStorage.getItem(CATALOG_STORAGE_KEY);
        if (rawCatalog) {
          const parsedCatalog = JSON.parse(rawCatalog);
          if (Array.isArray(parsedCatalog) && parsedCatalog.length > 0) {
            setProducts(parsedCatalog);
          }
        }
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.cart)) setCart(parsed.cart);
          if (Array.isArray(parsed.wishlist)) setWishlist(parsed.wishlist);
          if (typeof parsed.promoCode === "string") setPromoCode(parsed.promoCode);
          if (parsed.currency === "XAF" || parsed.currency === "NGN") {
            setCurrency(parsed.currency);
          }
        }
      } catch {
        // Ignore storage read errors
      } finally {
        setHydrated(true);
      }
    });
  }, []);

  // Load products from MongoDB API (or local fallback if .env.local not set yet)
  useEffect(() => {
    let cancelled = false;
    async function loadProducts() {
      try {
        const res = await fetch("/api/products");
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
          if (data.source === "mongodb") {
            setDbSource("mongodb");
          }
        }
      } catch {
        // Keep fallback
      }
    }
    loadProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch live exchange rates for XAF (FCFA) and NGN
  useEffect(() => {
    let cancelled = false;
    async function fetchRates() {
      try {
        const res = await fetch("https://open.er-api.com/v6/latest/USD");
        if (!res.ok) return;
        const data = await res.json();
        const xaf = data?.rates?.XAF;
        const ngn = data?.rates?.NGN;
        if (!cancelled && typeof xaf === "number" && typeof ngn === "number") {
          setRates({ XAF: xaf, NGN: ngn });
          setIsLiveRates(true);
        }
      } catch {
        // Keep fallback rates if offline
      }
    }
    fetchRates();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ cart, wishlist, promoCode, currency })
      );
      window.localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(products));
    } catch {
      // Ignore storage write errors
    }
  }, [cart, wishlist, promoCode, currency, products, hydrated]);

  const addProduct = async (input: NewProductInput): Promise<Product> => {
    const baseSlug = input.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const uniqueSuffix = Date.now().toString(36).slice(-4);
    const optimistic: Product = {
      ...input,
      id: `prod-${Date.now()}`,
      slug: `${baseSlug || "item"}-${uniqueSuffix}`,
      sku: `MA-${input.audience[0]}${uniqueSuffix.toUpperCase()}`,
    };
    setProducts((prev) => [optimistic, ...prev]);

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.product) {
          setProducts((prev) =>
            prev.map((p) => (p.id === optimistic.id ? data.product : p))
          );
          return data.product;
        }
      }
    } catch {
      // Keep optimistic product
    }
    return optimistic;
  };

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === id
          ? { ...item, product: { ...item.product, ...updates } }
          : item
      )
    );
    try {
      await fetch(`/api/products/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
    } catch {
      // Ignore network error
    }
  };

  const deleteProduct = async (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((item) => item.product.id !== id));
    setWishlist((prev) => prev.filter((wid) => wid !== id));
    try {
      await fetch(`/api/products/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    } catch {
      // Ignore network error
    }
  };

  const resetCatalog = async () => {
    setProducts(PRODUCTS);
    try {
      window.localStorage.removeItem(CATALOG_STORAGE_KEY);
      await fetch("/api/products", { method: "PUT" });
    } catch {
      // Ignore
    }
  };

  const formatPrice = (amountUsd: number) =>
    formatAmount(amountUsd, currency, rates);

  const addToCart = (
    product: Product,
    size: string,
    color: string,
    quantity = 1
  ) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.product.id === product.id &&
          item.size === size &&
          item.color === color
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }
      return [...prev, { product, size, color, quantity }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string, size: string, color: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(
            item.product.id === productId &&
            item.size === size &&
            item.color === color
          )
      )
    );
  };

  const updateQuantity = (
    productId: string,
    size: string,
    color: string,
    quantity: number
  ) => {
    if (quantity <= 0) {
      removeFromCart(productId, size, color);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId &&
        item.size === size &&
        item.color === color
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    setPromoCode(null);
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  const applyPromoCode = (code: string) => {
    const normalized = code.trim().toUpperCase();
    if (normalized === "AYUK10") {
      setPromoCode("AYUK10");
      return true;
    }
    return false;
  };

  const clearPromoCode = () => setPromoCode(null);

  const itemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) =>
          sum +
          getItemUnitPriceUsd(item.product.price, item.quantity) * item.quantity,
        0
      ),
    [cart]
  );

  const discount = useMemo(
    () => (promoCode === "AYUK10" ? Math.round(subtotal * 0.1) : 0),
    [promoCode, subtotal]
  );

  const total = Math.max(0, subtotal - discount);

  return (
    <StoreContext.Provider
      value={{
        products,
        dbSource,
        addProduct,
        updateProduct,
        deleteProduct,
        resetCatalog,
        cart,
        wishlist,
        isCartOpen,
        setIsCartOpen,
        isWishlistOpen,
        setIsWishlistOpen,
        currency,
        setCurrency,
        rates,
        isLiveRates,
        formatPrice,
        activeAudience,
        setActiveAudience,
        activeCategory,
        setActiveCategory,
        searchQuery,
        setSearchQuery,
        sortBy,
        setSortBy,
        promoCode,
        applyPromoCode,
        clearPromoCode,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleWishlist,
        isWishlisted,
        itemCount,
        subtotal,
        discount,
        total,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return ctx;
}
