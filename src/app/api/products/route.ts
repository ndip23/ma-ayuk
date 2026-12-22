import { NextResponse } from "next/server";
import { PRODUCTS, Product } from "@/data/products";
import { getDb, isMongoConfigured } from "@/lib/mongodb";
import { getCurrentAdmin } from "@/lib/auth";

const ALLOWED_AUDIENCES = new Set(["Women", "Men", "Children"]);
const ALLOWED_CATEGORIES = new Set([
  "Dresses",
  "Shoes",
  "Outerwear",
  "Tailoring",
  "Knitwear",
  "Accessories",
]);
const ALLOWED_BADGES = new Set(["NEW", "SIGNATURE", "LIMITED"]);

function isSafeImageSrc(src: string): boolean {
  return (
    src.startsWith("/") ||
    src.startsWith("https://") ||
    src.startsWith("http://") ||
    src.startsWith("data:image/")
  );
}

export async function GET() {
  if (!isMongoConfigured()) {
    return NextResponse.json({
      products: PRODUCTS,
      source: "local-fallback",
    });
  }

  try {
    const db = await getDb();
    const col = db.collection<Product>("products");
    const count = await col.countDocuments();

    if (count === 0) {
      await col.insertMany(PRODUCTS.map((p) => ({ ...p })));
    }

    const docs = await col
      .find({}, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      products: docs,
      source: "mongodb",
    });
  } catch (err) {
    console.error("MongoDB GET /api/products error:", err);
    return NextResponse.json(
      { products: PRODUCTS, source: "local-fallback", error: "DB connection error" },
      { status: 200 }
    );
  }
}

export async function POST(req: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const rawName = String(body?.name || "").trim().slice(0, 120);
    const numericPrice = Number(body?.price);

    if (!rawName || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      return NextResponse.json(
        { error: "Valid product name and positive price are required" },
        { status: 400 }
      );
    }

    const audience = ALLOWED_AUDIENCES.has(body?.audience)
      ? body.audience
      : "Women";
    const category = ALLOWED_CATEGORIES.has(body?.category)
      ? body.category
      : "Dresses";
    const badge = ALLOWED_BADGES.has(body?.badge) ? body.badge : undefined;
    const rawImage = String(body?.image || "/images/photos/womens-dresses-1.jpg");
    const safeImage = isSafeImageSrc(rawImage)
      ? rawImage
      : "/images/photos/womens-dresses-1.jpg";

    const baseSlug = rawName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const uniqueSuffix = Date.now().toString(36).slice(-4);

    const newProduct: Product & { createdAt: number } = {
      id: `prod-${Date.now()}`,
      slug: `${baseSlug || "item"}-${uniqueSuffix}`,
      sku: `MA-${String(audience)[0]}${uniqueSuffix.toUpperCase()}`,
      name: rawName,
      audience,
      category,
      price: Math.round(numericPrice),
      badge,
      description: String(body?.description || "").trim().slice(0, 1000),
      fabric: String(body?.fabric || "Premium Boutique Fabric")
        .trim()
        .slice(0, 200),
      care: String(body?.care || "Gentle wash or dry clean.")
        .trim()
        .slice(0, 200),
      sizes:
        Array.isArray(body?.sizes) && body.sizes.length > 0
          ? body.sizes.map((s: unknown) => String(s).trim().slice(0, 16)).filter(Boolean)
          : ["S", "M", "L"],
      colors:
        Array.isArray(body?.colors) && body.colors.length > 0
          ? body.colors.slice(0, 8)
          : [],
      image: safeImage,
      createdAt: Date.now(),
    };

    if (isMongoConfigured()) {
      const db = await getDb();
      await db.collection("products").insertOne({ ...newProduct });
    }

    return NextResponse.json({ product: newProduct }, { status: 201 });
  } catch (err) {
    console.error("POST /api/products error:", err);
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}

export async function PUT() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isMongoConfigured()) {
    return NextResponse.json({ products: PRODUCTS, source: "local-fallback" });
  }

  try {
    const db = await getDb();
    const col = db.collection("products");
    await col.deleteMany({});
    await col.insertMany(PRODUCTS.map((p) => ({ ...p })));
    return NextResponse.json({ products: PRODUCTS, source: "mongodb" });
  } catch (err) {
    console.error("PUT /api/products error:", err);
    return NextResponse.json(
      { error: "Failed to reset catalog" },
      { status: 500 }
    );
  }
}
