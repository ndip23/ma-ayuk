"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Audience, Category, Product } from "@/data/products";
import { DEFAULT_CURRENCIES, useStore } from "@/context/StoreContext";
import { CheckIcon } from "@/components/Icons";

interface AdminUser {
  email: string;
  name: string;
  role: string;
}

const ADMIN_AUDIENCES: Exclude<Audience, "All">[] = [
  "Women",
  "Men",
  "Children",
];

const ADMIN_CATEGORIES: Exclude<Category, "All">[] = [
  "Dresses",
  "Shoes",
  "Outerwear",
  "Tailoring",
  "Knitwear",
  "Accessories",
];

const PRESET_COLORS = [
  { name: "Original", hex: "#1A1410", filterCss: "none" },
  {
    name: "Terracotta",
    hex: "#B85332",
    filterCss: "sepia(0.85) hue-rotate(-32deg) saturate(2.4) brightness(0.95)",
  },
  {
    name: "Emerald",
    hex: "#064E3B",
    filterCss: "sepia(0.85) hue-rotate(95deg) saturate(2.1) brightness(0.9)",
  },
  {
    name: "Royal Blue",
    hex: "#1E3A8A",
    filterCss: "sepia(0.85) hue-rotate(175deg) saturate(2.3) brightness(0.95)",
  },
  {
    name: "Gold",
    hex: "#C59B43",
    filterCss: "sepia(0.9) hue-rotate(8deg) saturate(2.2) brightness(1.05)",
  },
];

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 700;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function AdminPage() {
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    resetCatalog,
    currency,
    rates,
    formatPrice,
  } = useStore();

  const [authLoading, setAuthLoading] = useState(true);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const [inventoryTab, setInventoryTab] = useState<
    "All" | "Shoes" | "Female" | "Male" | "Kids" | "Dresses"
  >("All");

  const [name, setName] = useState("");
  const [audience, setAudience] =
    useState<Exclude<Audience, "All">>("Women");
  const [category, setCategory] =
    useState<Exclude<Category, "All">>("Dresses");
  const [localPrice, setLocalPrice] = useState("");
  const [sizesInput, setSizesInput] = useState("S, M, L, XL");
  const [fabric, setFabric] = useState("100% Breathable Cotton-Silk");
  const [description, setDescription] = useState("");
  const [badge, setBadge] = useState<"" | "NEW" | "SIGNATURE" | "LIMITED">(
    "NEW"
  );
  const [imagePreview, setImagePreview] = useState<string>(
    "/images/photos/womens-dresses-1.jpg"
  );
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [justPosted, setJustPosted] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPriceLocal, setEditPriceLocal] = useState("");
  const [editName, setEditName] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (!cancelled) setAdminUser(data.admin ?? null);
        }
      } catch {
        // Ignore
      } finally {
        if (!cancelled) setAuthLoading(false);
      }
    }
    checkAuth();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Invalid credentials");
      } else {
        setAdminUser(data.admin);
        setLoginPassword("");
      }
    } catch {
      setLoginError("Unable to sign in. Please try again.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAdminUser(null);
  };

  const activeRate =
    rates[currency] ?? DEFAULT_CURRENCIES[currency].rateFromUsd;
  const currencyLabel = DEFAULT_CURRENCIES[currency].label;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setUploadStatus(null);
    try {
      const compressed = await compressImageFile(file);
      setImagePreview(compressed);
      setImageUrlInput("");

      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: compressed }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.url) {
          setImagePreview(data.url);
          setUploadStatus("Uploaded to Cloudinary");
        }
      } else {
        setUploadStatus(
          "Using local preview (add Cloudinary keys in .env.local)"
        );
      }
    } catch {
      setUploadStatus("Using local preview");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericLocal = parseFloat(localPrice);
    if (!name.trim() || isNaN(numericLocal) || numericLocal <= 0) return;

    const priceInUsd = Math.max(1, Math.round(numericLocal / activeRate));
    const parsedSizes = sizesInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    await addProduct({
      name: name.trim(),
      audience,
      category,
      price: priceInUsd,
      badge: badge || undefined,
      description:
        description.trim() ||
        `Fresh boutique arrival in ${category.toLowerCase()} for ${audience.toLowerCase()}. Available in retail and wholesale packs.`,
      fabric: fabric.trim() || "Premium Boutique Fabric",
      care: "Gentle wash or dry clean.",
      sizes: parsedSizes.length > 0 ? parsedSizes : ["S", "M", "L"],
      colors: PRESET_COLORS,
      image: imageUrlInput.trim() || imagePreview,
    });

    setName("");
    setLocalPrice("");
    setDescription("");
    setImageUrlInput("");
    setJustPosted(true);
    setTimeout(() => setJustPosted(false), 2500);
  };

  const startEditing = (product: Product) => {
    setEditingId(product.id);
    setEditName(product.name);
    setEditPriceLocal(String(Math.round(product.price * activeRate)));
  };

  const saveEdit = (productId: string) => {
    const numericLocal = parseFloat(editPriceLocal);
    if (!editName.trim() || isNaN(numericLocal) || numericLocal <= 0) return;
    const newUsd = Math.max(1, Math.round(numericLocal / activeRate));
    updateProduct(productId, {
      name: editName.trim(),
      price: newUsd,
    });
    setEditingId(null);
  };

  if (authLoading) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center text-xs font-mono uppercase tracking-[0.2em] text-[#6E6259]">
        Checking Boutique Session...
      </div>
    );
  }

  if (!adminUser) {
    return (
      <div className="max-w-md mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <form
          onSubmit={handleLogin}
          className="bg-white border border-[#E2D8CA] rounded-lg p-6 sm:p-8 shadow-sm space-y-5"
        >
          <div className="space-y-1.5 border-b border-[#F0E8DC] pb-4">
            <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#B85332] font-semibold">
              MA AYUK Boutique
            </p>
            <h1 className="font-serif text-2xl font-semibold text-[#1A1410]">
              Admin Sign In
            </h1>
            <p className="text-xs text-[#6E6259]">
              Sign in to post new dresses &amp; shoes, update prices, or remove
              items.
            </p>
          </div>

          {loginError && (
            <div className="p-3 bg-[#B85332]/10 border border-[#B85332]/30 text-[#B85332] text-xs font-medium rounded">
              {loginError}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-[#4A453E]">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="Email address"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF8F3] border border-[#D4C7B4] rounded outline-none focus:border-[#064E3B]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-[#4A453E]">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-3.5 pr-11 py-2.5 text-sm bg-[#FBF8F3] border border-[#D4C7B4] rounded outline-none focus:border-[#064E3B]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6E6259] hover:text-[#1A1410] cursor-pointer"
              >
                {showPassword ? (
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                  >
                    <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-6.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-2.16 3.19" />
                    <path d="m1 1 22 22" />
                    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                  </svg>
                ) : (
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loggingIn}
            className="w-full py-3.5 bg-[#064E3B] hover:bg-[#1B6B2F] text-white text-xs uppercase tracking-[0.18em] font-semibold rounded transition-colors cursor-pointer disabled:opacity-60"
          >
            {loggingIn ? "Signing In..." : "Sign In to Admin Panel"}
          </button>

          <div className="pt-2 text-center">
            <Link
              href="/"
              className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#6E6259] hover:text-[#1A1410] underline underline-offset-4"
            >
              &larr; Back to Storefront
            </Link>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 sm:py-14">
      {/* Header Bar */}
      <div className="pb-6 mb-8 border-b border-[#E2D8CA] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#B85332] font-semibold">
            MA AYUK Boutique Manager &middot; {adminUser.email}
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight mt-1">
            Admin Panel &mdash; Post &amp; Manage Products
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={resetCatalog}
            className="px-3.5 py-2 border border-[#D4C7B4] bg-white text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.12em] text-[#6E6259] hover:text-[#B85332] hover:border-[#B85332] rounded cursor-pointer"
          >
            Reset Catalog
          </button>
          <Link
            href="/"
            className="px-4 py-2 bg-[#1B6B2F] text-white text-[10px] sm:text-[11px] uppercase tracking-[0.14em] font-semibold rounded hover:bg-[#064E3B] transition-colors"
          >
            View Store &rarr;
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="px-3.5 py-2 bg-[#1A1410] text-white text-[10px] sm:text-[11px] uppercase tracking-[0.14em] font-semibold rounded hover:bg-[#B85332] transition-colors cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Left: Post New Item Form */}
        <section className="lg:col-span-5">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#E2D8CA] rounded-lg p-5 sm:p-6 space-y-5 lg:sticky lg:top-24 shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-[#F0E8DC] pb-3">
              <h2 className="font-serif text-lg font-semibold text-[#1A1410]">
                Post a New Product
              </h2>
              <span className="text-[10px] font-mono uppercase bg-[#E4EDE7] text-[#064E3B] px-2.5 py-1 rounded-full">
                Currency: {currencyLabel}
              </span>
            </div>

            {justPosted && (
              <div className="flex items-center gap-2 p-3 bg-[#E4EDE7] border border-[#1B6B2F]/30 text-[#064E3B] text-xs font-semibold rounded">
                <CheckIcon className="w-4 h-4 shrink-0" />
                <span>Product posted! It is now live on the storefront.</span>
              </div>
            )}

            {/* Photo Upload + Preview */}
            <div className="space-y-2.5">
              <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-[#4A453E]">
                Product Photo (Phone / Computer)
              </label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-24 h-28 bg-[#FBF8F3] border border-[#E2D8CA] rounded overflow-hidden shrink-0">
                  <img
                    src={imageUrlInput.trim() || imagePreview}
                    alt="Preview"
                    className="w-full h-full object-contain p-1.5"
                  />
                </div>
                <div className="flex-1 space-y-2 min-w-0">
                  <label className="inline-block px-4 py-2 bg-[#064E3B] hover:bg-[#1B6B2F] text-white text-[11px] uppercase tracking-[0.14em] font-semibold rounded cursor-pointer transition-colors">
                    {uploadingImage ? "Uploading..." : "Upload Image"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                  {uploadStatus && (
                    <p className="text-[10px] font-mono text-[#064E3B]">
                      {uploadStatus}
                    </p>
                  )}
                  <input
                    type="url"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="Or paste an image URL..."
                    className="w-full px-3 py-2 text-xs bg-[#FBF8F3] border border-[#D4C7B4] rounded outline-none focus:border-[#064E3B]"
                  />
                </div>
              </div>
            </div>

            {/* Product Name */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-[#4A453E]">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Royal Kente Evening Gown"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4C7B4] rounded outline-none focus:border-[#064E3B]"
              />
            </div>

            {/* Department & Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-[#4A453E]">
                  For Who?
                </label>
                <select
                  value={audience}
                  onChange={(e) =>
                    setAudience(e.target.value as Exclude<Audience, "All">)
                  }
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4C7B4] rounded outline-none focus:border-[#064E3B]"
                >
                  {ADMIN_AUDIENCES.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-[#4A453E]">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as Exclude<Category, "All">)
                  }
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4C7B4] rounded outline-none focus:border-[#064E3B]"
                >
                  {ADMIN_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Price & Badge */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-[#4A453E]">
                  Price ({currencyLabel}) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={localPrice}
                  onChange={(e) => setLocalPrice(e.target.value)}
                  placeholder={
                    currency === "XAF" ? "e.g. 45000" : "e.g. 85000"
                  }
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-[#D4C7B4] rounded outline-none focus:border-[#064E3B]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-[#4A453E]">
                  Tag Badge
                </label>
                <select
                  value={badge}
                  onChange={(e) =>
                    setBadge(
                      e.target.value as "" | "NEW" | "SIGNATURE" | "LIMITED"
                    )
                  }
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4C7B4] rounded outline-none focus:border-[#064E3B]"
                >
                  <option value="NEW">NEW</option>
                  <option value="SIGNATURE">SIGNATURE</option>
                  <option value="LIMITED">LIMITED</option>
                  <option value="">None</option>
                </select>
              </div>
            </div>

            {/* Sizes & Fabric */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-[#4A453E]">
                  Sizes (comma separated)
                </label>
                <input
                  type="text"
                  value={sizesInput}
                  onChange={(e) => setSizesInput(e.target.value)}
                  placeholder="S, M, L or 38, 39, 40"
                  className="w-full px-3.5 py-2 text-xs font-mono bg-white border border-[#D4C7B4] rounded outline-none focus:border-[#064E3B]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-[#4A453E]">
                  Fabric / Material
                </label>
                <input
                  type="text"
                  value={fabric}
                  onChange={(e) => setFabric(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-white border border-[#D4C7B4] rounded outline-none focus:border-[#064E3B]"
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-[#4A453E]">
                Description (Optional)
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe fit, fabric, or styling..."
                className="w-full px-3.5 py-2 text-sm bg-white border border-[#D4C7B4] rounded outline-none focus:border-[#064E3B]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-[#B85332] hover:bg-[#064E3B] text-white text-xs uppercase tracking-[0.18em] font-semibold rounded transition-colors cursor-pointer"
            >
              Publish Product to Store
            </button>
          </form>
        </section>

        {/* Right: Manage Posted Products (Separated by Shoes, Female, Male, Kids & Dresses) */}
        <section className="lg:col-span-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-semibold text-[#1A1410]">
              Posted Inventory ({products.length} Items)
            </h2>
            <span className="text-[11px] font-mono text-[#6E6259]">
              Edit prices or delete items anytime
            </span>
          </div>

          {/* Separation Tabs */}
          <div className="flex flex-wrap gap-2 pb-2 border-b border-[#E2D8CA]">
            {(
              [
                { key: "All", label: "All", count: products.length },
                {
                  key: "Shoes",
                  label: "Shoes",
                  count: products.filter((p) => p.category === "Shoes").length,
                },
                {
                  key: "Female",
                  label: "Female",
                  count: products.filter((p) => p.audience === "Women").length,
                },
                {
                  key: "Male",
                  label: "Male",
                  count: products.filter((p) => p.audience === "Men").length,
                },
                {
                  key: "Kids",
                  label: "Kids",
                  count: products.filter((p) => p.audience === "Children")
                    .length,
                },
                {
                  key: "Dresses",
                  label: "Dresses",
                  count: products.filter((p) => p.category === "Dresses")
                    .length,
                },
              ] as const
            ).map((tab) => {
              const active = inventoryTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setInventoryTab(tab.key)}
                  className={`px-3.5 py-1.5 text-[11px] font-mono uppercase tracking-[0.12em] rounded border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#064E3B] text-white border-[#064E3B] font-semibold"
                      : "bg-white text-[#4A453E] border-[#D4C7B4] hover:border-[#064E3B]"
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>

          {(() => {
            const renderCard = (product: Product) => {
              const isEditing = editingId === product.id;
              return (
                <div
                  key={product.id}
                  className="bg-white border border-[#E2D8CA] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center gap-4"
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-16 h-20 object-contain bg-[#FBF8F3] border border-[#F0E8DC] rounded p-1 shrink-0"
                    />

                    <div className="flex-1 min-w-0 space-y-1">
                      {isEditing ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="px-2.5 py-1.5 text-sm border border-[#064E3B] rounded outline-none"
                          />
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              value={editPriceLocal}
                              onChange={(e) =>
                                setEditPriceLocal(e.target.value)
                              }
                              className="w-full px-2.5 py-1.5 text-sm font-mono border border-[#064E3B] rounded outline-none"
                            />
                            <span className="text-xs font-mono text-[#6E6259]">
                              {currencyLabel}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-[#1A1410] truncate">
                              {product.name}
                            </p>
                            {product.badge && (
                              <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 bg-[#E4EDE7] text-[#064E3B] rounded">
                                {product.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] font-mono text-[#6E6259]">
                            {product.audience} &bull; {product.category} &bull;{" "}
                            <strong className="text-[#064E3B]">
                              {formatPrice(product.price)}
                            </strong>
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0 justify-end">
                    {isEditing ? (
                      <>
                        <button
                          type="button"
                          onClick={() => saveEdit(product.id)}
                          className="px-3 py-1.5 bg-[#1B6B2F] text-white text-[11px] uppercase tracking-[0.12em] font-semibold rounded cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 border border-[#D4C7B4] text-[11px] uppercase tracking-[0.12em] rounded cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => startEditing(product)}
                          className="px-3 py-1.5 border border-[#D4C7B4] hover:border-[#064E3B] text-[11px] uppercase tracking-[0.12em] font-medium rounded cursor-pointer"
                        >
                          Edit Price
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProduct(product.id)}
                          className="px-3 py-1.5 bg-[#B85332]/10 hover:bg-[#B85332] text-[#B85332] hover:text-white text-[11px] uppercase tracking-[0.12em] font-semibold rounded transition-colors cursor-pointer"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            };

            if (inventoryTab === "All") {
              const groups = [
                {
                  title: "Shoes (All)",
                  items: products.filter((p) => p.category === "Shoes"),
                },
                {
                  title: "Female (Dresses & Apparel)",
                  items: products.filter(
                    (p) => p.audience === "Women" && p.category !== "Shoes"
                  ),
                },
                {
                  title: "Male (Apparel & Accessories)",
                  items: products.filter(
                    (p) => p.audience === "Men" && p.category !== "Shoes"
                  ),
                },
                {
                  title: "Kids (Dresses & Apparel)",
                  items: products.filter(
                    (p) => p.audience === "Children" && p.category !== "Shoes"
                  ),
                },
              ];

              return (
                <div className="space-y-8">
                  {groups.map(
                    (group) =>
                      group.items.length > 0 && (
                        <div key={group.title} className="space-y-3">
                          <h3 className="text-xs font-mono uppercase tracking-[0.18em] text-[#B85332] font-semibold border-b border-[#F0E8DC] pb-1.5">
                            {group.title} ({group.items.length})
                          </h3>
                          <div className="space-y-3">
                            {group.items.map(renderCard)}
                          </div>
                        </div>
                      )
                  )}
                </div>
              );
            }

            const filtered = products.filter((p) => {
              if (inventoryTab === "Shoes") return p.category === "Shoes";
              if (inventoryTab === "Dresses") return p.category === "Dresses";
              if (inventoryTab === "Female") return p.audience === "Women";
              if (inventoryTab === "Male") return p.audience === "Men";
              if (inventoryTab === "Kids") return p.audience === "Children";
              return true;
            });

            return filtered.length === 0 ? (
              <div className="p-8 text-center bg-white border border-[#E2D8CA] rounded-lg text-sm text-[#6E6259]">
                No items in {inventoryTab} yet.
              </div>
            ) : (
              <div className="space-y-3">{filtered.map(renderCard)}</div>
            );
          })()}
        </section>
      </div>
    </div>
  );
}
