import crypto from "crypto";
import fs from "fs";
import path from "path";
import { cookies } from "next/headers";
import { readDb } from "@/lib/serverStore";
import { toPublicUser, type PublicUser } from "@/lib/types";

export const SESSION_COOKIE_NAME = "midar_session";
const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 14; // 14 days

// Secret hidden admin route segment (configurable via env var MIDAR_ADMIN_PATH)
export const ADMIN_SECRET_PATH =
  process.env.MIDAR_ADMIN_PATH?.trim() || "ctrl-8f4k9m2x7q1v5p3n";

const DATA_DIR = path.join(process.cwd(), "data");
const SECRET_FILE = path.join(DATA_DIR, ".midar-session-key");

function getSecret(): string {
  const envSecret = process.env.MIDAR_SESSION_SECRET?.trim();
  if (envSecret) return envSecret;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(SECRET_FILE)) {
    const val = fs.readFileSync(SECRET_FILE, "utf8").trim();
    if (val.length >= 32) return val;
  }
  const generated = crypto.randomBytes(32).toString("hex");
  fs.writeFileSync(SECRET_FILE, generated, { encoding: "utf8", mode: 0o600 });
  return generated;
}

function sign(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function createSessionToken(userId: string): string {
  const payload = {
    uid: userId,
    exp: Date.now() + SESSION_MAX_AGE_SEC * 1000,
    nonce: crypto.randomBytes(8).toString("hex"),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = sign(payloadB64);
  return `${payloadB64}.${signature}`;
}

export function verifySessionToken(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, providedSig] = parts;
  const expectedSig = sign(payloadB64);
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as { uid?: string; exp?: number };
    if (!parsed.uid || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed.uid;
  } catch {
    return null;
  }
}

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_MAX_AGE_SEC,
};

export async function getCurrentUser(): Promise<PublicUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;
    const uid = verifySessionToken(token);
    if (!uid) return null;
    const db = readDb();
    const user = db.users.find((u) => u.id === uid);
    return user ? toPublicUser(user) : null;
  } catch {
    return null;
  }
}

// Simple brute-force rate limiter (5 failed attempts => 5-minute lock)
const MAX_ATTEMPTS = 5;
const LOCK_DURATION_MS = 5 * 60 * 1000;
const attemptMap = new Map<string, { count: number; lockedUntil: number }>();

export function checkLoginLimit(key: string): {
  allowed: boolean;
  retryAfterSec: number;
} {
  const entry = attemptMap.get(key);
  if (!entry) return { allowed: true, retryAfterSec: 0 };
  if (entry.lockedUntil > Date.now()) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((entry.lockedUntil - Date.now()) / 1000),
    };
  }
  if (entry.lockedUntil > 0 && entry.lockedUntil <= Date.now()) {
    attemptMap.delete(key);
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordLoginFailure(key: string): void {
  const entry = attemptMap.get(key) ?? { count: 0, lockedUntil: 0 };
  entry.count += 1;
  if (entry.count >= MAX_ATTEMPTS) {
    entry.lockedUntil = Date.now() + LOCK_DURATION_MS;
  }
  attemptMap.set(key, entry);
}

export function clearLoginFailures(key: string): void {
  attemptMap.delete(key);
}

export function validateAvatarUrl(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/images/")) return trimmed;
  if (/^https:\/\//i.test(trimmed) && trimmed.length < 1000) return trimmed;
  if (
    /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(trimmed) &&
    trimmed.length <= 2_200_000
  ) {
    return trimmed;
  }
  return undefined;
}

export function getPublicOrigin(req: Request): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envUrl) return envUrl.replace(/\/+$/, "");
  const forwardedHost = req.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const host = forwardedHost || req.headers.get("host")?.trim();
  const forwardedProto = req.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();
  if (host && !host.startsWith("0.0.0.0")) {
    const proto =
      forwardedProto ||
      (host.includes("localhost") || host.startsWith("127.0.0.1")
        ? "http"
        : "https");
    return `${proto}://${host}`;
  }
  return "https://x.musab74.men";
}
