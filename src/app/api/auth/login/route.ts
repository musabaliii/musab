import { NextResponse, type NextRequest } from "next/server";
import {
  checkLoginLimit,
  clearLoginFailures,
  createSessionToken,
  recordLoginFailure,
  SESSION_COOKIE_NAME,
  SESSION_COOKIE_OPTIONS,
} from "@/lib/auth";
import { readDb, verifyPassword } from "@/lib/serverStore";
import { normalizeUsername, toPublicUser } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      identifier?: string;
      email?: string;
      password?: string;
    };
    const rawIdentifier = (body.identifier ?? body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";

    if (!rawIdentifier || !password) {
      return NextResponse.json({ error: "missing_credentials" }, { status: 400 });
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rateKey = `${ip}:${rawIdentifier}`;
    const limit = checkLoginLimit(rateKey);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "rate_limited", retryAfterSec: limit.retryAfterSec },
        { status: 429 }
      );
    }

    const db = readDb();
    const normalized = normalizeUsername(rawIdentifier);
    const user = db.users.find(
      (u) =>
        u.email.toLowerCase() === rawIdentifier ||
        u.username.toLowerCase() === normalized
    );

    if (!user || !verifyPassword(password, user.passwordHash)) {
      recordLoginFailure(rateKey);
      return NextResponse.json({ error: "invalid_credentials" }, { status: 401 });
    }

    clearLoginFailures(rateKey);
    const token = createSessionToken(user.id);
    const res = NextResponse.json({ user: toPublicUser(user) });
    res.cookies.set(SESSION_COOKIE_NAME, token, SESSION_COOKIE_OPTIONS);
    return res;
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
