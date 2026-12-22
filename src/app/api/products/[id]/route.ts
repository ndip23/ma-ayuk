import { NextResponse } from "next/server";
import { getDb, isMongoConfigured } from "@/lib/mongodb";
import { getCurrentAdmin } from "@/lib/auth";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();

    // Whitelist only safe updatable fields
    const safeUpdates: Record<string, unknown> = {};
    if (typeof body?.name === "string" && body.name.trim()) {
      safeUpdates.name = body.name.trim().slice(0, 120);
    }
    if (body?.price !== undefined) {
      const p = Number(body.price);
      if (!Number.isFinite(p) || p <= 0) {
        return NextResponse.json(
          { error: "Price must be a positive number" },
          { status: 400 }
        );
      }
      safeUpdates.price = Math.round(p);
    }
    if (typeof body?.description === "string") {
      safeUpdates.description = body.description.trim().slice(0, 1000);
    }

    if (Object.keys(safeUpdates).length === 0) {
      return NextResponse.json(
        { error: "No valid fields to update" },
        { status: 400 }
      );
    }

    if (isMongoConfigured()) {
      const db = await getDb();
      await db.collection("products").updateOne({ id }, { $set: safeUpdates });
    }

    return NextResponse.json({ ok: true, id, updates: safeUpdates });
  } catch (err) {
    console.error("PATCH /api/products/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;

    if (isMongoConfigured()) {
      const db = await getDb();
      await db.collection("products").deleteOne({ id });
    }

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error("DELETE /api/products/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
