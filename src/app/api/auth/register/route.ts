import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_COOKIE_OPTIONS,
  validateAvatarUrl,
} from "@/lib/auth";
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

    const nameAr = (body.name ?? "").trim();
    const nameEn = (body.nameEn ?? nameAr).trim();
    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";
    const username =
      normalizeUsername(body.username ?? "") ||
      normalizeUsername(email.split("@")[0] ?? "");

    if (
      !nameAr ||
      !email ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      username.length < 3
    ) {
      return NextResponse.json({ error: "invalid_input" }, { status: 400 });
    }

    if (password.length < 6) {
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
      role: "author",
      initials: computeInitials(nameEn || nameAr),
      accent: accentPick,
      avatarUrl: validAvatar || undefined,
      provider: "local",
      name: { ar: nameAr, en: nameEn || nameAr },
      bioRole: {
        ar: (body.roleTitle ?? "").trim() || "كاتب مساهم",
        en: (body.roleTitle ?? "").trim() || "Contributing Writer",
      },
      bio: {
        ar: (body.bio ?? "").trim() || "كاتب جديد في منصة مدار.",
        en: (body.bio ?? "").trim() || "New contributor at Midar.",
      },
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    writeDb(db);

    const token = createSessionToken(newUser.id);
    const res = NextResponse.json(
      { user: toPublicUser(newUser) },
      { status: 201 }
    );
    res.cookies.set(SESSION_COOKIE_NAME, token, SESSION_COOKIE_OPTIONS);
    return res;
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
