import { NextResponse } from "next/server";
import { ensureSeededAdmin, getCurrentAdmin } from "@/lib/auth";

export async function GET() {
  try {
    await ensureSeededAdmin();
  } catch (err) {
    console.error("Admin seed check error:", err);
  }

  const admin = await getCurrentAdmin();
  return NextResponse.json({ admin });
}
