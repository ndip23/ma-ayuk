import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  authenticateAdmin,
  signSessionToken,
} from "@/lib/auth";

const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60 * 1000;

function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "local";
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const now = Date.now();
  const record = loginAttempts.get(ip);

  if (record && record.resetAt > now && record.count >= MAX_ATTEMPTS) {
    return NextResponse.json(
      { error: "Too many login attempts. Please try again in 15 minutes." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const email = String(body?.email || "");
    const password = String(body?.password || "");

    const admin = await authenticateAdmin(email, password);
    if (!admin) {
      const nextCount =
        record && record.resetAt > now ? record.count + 1 : 1;
      loginAttempts.set(ip, {
        count: nextCount,
        resetAt: record && record.resetAt > now ? record.resetAt : now + WINDOW_MS,
      });
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    loginAttempts.delete(ip);

    const token = signSessionToken(admin);
    const res = NextResponse.json(
      { admin },
      { headers: { "Cache-Control": "no-store" } }
    );
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error("POST /api/auth/login error:", err);
    return NextResponse.json(
      { error: "Login failed" },
      { status: 500 }
    );
  }
}
