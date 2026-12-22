import crypto from "crypto";
import { cookies } from "next/headers";
import { getDb, isMongoConfigured } from "./mongodb";

export const ADMIN_COOKIE_NAME = "ma_ayuk_admin_session";

interface AdminDoc {
  id: string;
  email: string;
  name: string;
  role: string;
  passwordHash: string;
  createdAt: number;
}

function getSigningSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET || process.env.MONGODB_URI;
  if (!secret || secret.trim().length < 16) {
    throw new Error(
      "ADMIN_SESSION_SECRET environment variable must be set (minimum 16 characters)."
    );
  }
  return secret;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64, {
    N: 16384,
    r: 8,
    p: 1,
  });
  return `${salt}:${derived.toString("hex")}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, originalHex] = storedHash.split(":");
  if (!salt || !originalHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64, {
      N: 16384,
      r: 8,
      p: 1,
    });
    const original = Buffer.from(originalHex, "hex");
    if (derived.length !== original.length) return false;
    return crypto.timingSafeEqual(derived, original);
  } catch {
    return false;
  }
}

export function signSessionToken(payload: {
  email: string;
  name: string;
  role: string;
}): string {
  const data = Buffer.from(
    JSON.stringify({
      email: payload.email,
      name: payload.name,
      role: payload.role,
      jti: crypto.randomBytes(12).toString("hex"),
      iat: Date.now(),
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined
): { email: string; name: string; role: string } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  if (!data || !sig) return null;

  let expectedSig: string;
  try {
    expectedSig = crypto
      .createHmac("sha256", getSigningSecret())
      .update(data)
      .digest("base64url");
  } catch {
    return null;
  }

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    if (typeof parsed.exp !== "number" || parsed.exp < Date.now()) {
      return null;
    }
    if (!parsed.email || !parsed.role) {
      return null;
    }
    return {
      email: String(parsed.email),
      name: String(parsed.name || ""),
      role: String(parsed.role),
    };
  } catch {
    return null;
  }
}

export async function ensureSeededAdmin(): Promise<void> {
  if (!isMongoConfigured()) return;

  const seedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const seedPassword = process.env.ADMIN_PASSWORD;
  if (!seedEmail || !seedPassword) return;

  const db = await getDb();
  const col = db.collection<AdminDoc>("admins");
  const existing = await col.findOne({ email: seedEmail });
  if (!existing) {
    await col.insertOne({
      id: `admin-${Date.now()}`,
      email: seedEmail,
      name: process.env.ADMIN_NAME || "Ma Ayuk Boutique Owner",
      role: "admin",
      passwordHash: hashPassword(seedPassword),
      createdAt: Date.now(),
    });
  }
}

export async function authenticateAdmin(
  email: string,
  password: string
): Promise<{ email: string; name: string; role: string } | null> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !password) return null;

  if (!isMongoConfigured()) {
    return null;
  }

  await ensureSeededAdmin();
  const db = await getDb();
  const admin = await db
    .collection<AdminDoc>("admins")
    .findOne({ email: normalizedEmail });

  if (!admin) return null;
  if (!verifyPassword(password, admin.passwordHash)) return null;

  return {
    email: admin.email,
    name: admin.name,
    role: admin.role,
  };
}

export async function getCurrentAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
