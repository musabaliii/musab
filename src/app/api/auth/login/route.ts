import { NextResponse, type NextRequest } from "next/server";
import {
  checkLoginLimit,
  clearLoginFailures,
  createSessionToken,
  getSessionCookieOptions,
  recordLoginFailure,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import { getClientIp } from "@/lib/security";
import { readDb, verifyPassword } from "@/lib/serverStore";
import { normalizeUsername, toPublicUser } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      identifier?: string;
      email?: string;
      password?: string;
    };
    const rawIdentifier = (body.identifier ?? body.email ?? "")
      .trim()
      .toLowerCase()
      .slice(0, 160);
    const password = typeof body.password === "string" ? body.password : "";

    if (!rawIdentifier || !password || password.length > 128) {
      return NextResponse.json({ error: "missing_credentials" }, { status: 400 });
    }

    const ip = getClientIp(req);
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
    const token = createSessionToken(user.id, user.tokenVersion ?? 1);
    const res = NextResponse.json({ user: toPublicUser(user) });
    res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions(req));
    return res;
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
