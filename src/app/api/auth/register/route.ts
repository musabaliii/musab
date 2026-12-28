import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import {
  createSessionToken,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  validateAvatarUrl,
} from "@/lib/auth";
import { checkRateLimit, getClientIp, isValidEmail } from "@/lib/security";
import { hashPassword, readDb, writeDb } from "@/lib/serverStore";
import {
  AVATAR_ACCENTS,
  normalizeUsername,
  toPublicUser,
  type UserRecord,
} from "@/lib/types";

function computeInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "M";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`register:${ip}`, 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "rate_limited", retryAfterSec: limit.retryAfterSec },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as {
      name?: string;
      nameEn?: string;
      username?: string;
      email?: string;
      password?: string;
      bio?: string;
      roleTitle?: string;
      avatarUrl?: string;
    };

    const nameAr = (body.name ?? "").trim().slice(0, 100);
    const nameEn = (body.nameEn ?? nameAr).trim().slice(0, 100);
    const email = (body.email ?? "").trim().toLowerCase();
    const password = typeof body.password === "string" ? body.password : "";
    const username =
      normalizeUsername(body.username ?? "") ||
      normalizeUsername(email.split("@")[0] ?? "");

    if (!nameAr || !isValidEmail(email) || username.length < 3) {
      return NextResponse.json({ error: "invalid_input" }, { status: 400 });
    }

    if (password.length < 6 || password.length > 128) {
      return NextResponse.json({ error: "weak_password" }, { status: 400 });
    }

    const db = readDb();
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return NextResponse.json({ error: "email_exists" }, { status: 409 });
    }
    if (db.users.some((u) => u.username.toLowerCase() === username)) {
      return NextResponse.json({ error: "username_exists" }, { status: 409 });
    }

    const validAvatar = validateAvatarUrl(body.avatarUrl);
    const accentPick =
      AVATAR_ACCENTS[db.users.length % AVATAR_ACCENTS.length].value;
    const newUser: UserRecord = {
      id: "usr-" + crypto.randomBytes(4).toString("hex"),
      username,
      email,
      passwordHash: hashPassword(password),
      tokenVersion: 1,
      role: "author",
      initials: computeInitials(nameEn || nameAr),
      accent: accentPick,
      avatarUrl: validAvatar || undefined,
      provider: "local",
      name: { ar: nameAr, en: nameEn || nameAr },
      bioRole: {
        ar: (body.roleTitle ?? "").trim().slice(0, 100) || "كاتب مساهم",
        en: (body.roleTitle ?? "").trim().slice(0, 100) || "Contributing Writer",
      },
      bio: {
        ar: (body.bio ?? "").trim().slice(0, 500) || "كاتب جديد في منصة مدار.",
        en: (body.bio ?? "").trim().slice(0, 500) || "New contributor at Midar.",
      },
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    writeDb(db);

    const token = createSessionToken(newUser.id, newUser.tokenVersion);
    const res = NextResponse.json(
      { user: toPublicUser(newUser) },
      { status: 201 }
    );
    res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions(req));
    return res;
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
