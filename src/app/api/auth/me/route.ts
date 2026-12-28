import { NextResponse, type NextRequest } from "next/server";
import {
  createSessionToken,
  getCurrentUser,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  validateAvatarUrl,
} from "@/lib/auth";
import { hashPassword, readDb, verifyPassword, writeDb } from "@/lib/serverStore";
import { normalizeUsername, toPublicUser } from "@/lib/types";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ user });
}

export async function PATCH(req: NextRequest) {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      nameAr?: string;
      nameEn?: string;
      username?: string;
      roleAr?: string;
      roleEn?: string;
      bioAr?: string;
      bioEn?: string;
      accent?: string;
      initials?: string;
      avatarUrl?: string;
      currentPassword?: string;
      newPassword?: string;
    };

    const db = readDb();
    const idx = db.users.findIndex((u) => u.id === current.id);
    if (idx === -1) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    const user = db.users[idx];

    let nextUsername = user.username;
    if (typeof body.username === "string" && body.username.trim()) {
      const candidate = normalizeUsername(body.username);
      if (candidate.length < 3) {
        return NextResponse.json({ error: "invalid_username" }, { status: 400 });
      }
      const taken = db.users.some(
        (u) => u.id !== user.id && u.username.toLowerCase() === candidate
      );
      if (taken) {
        return NextResponse.json({ error: "username_exists" }, { status: 409 });
      }
      nextUsername = candidate;
    }

    let nextPasswordHash = user.passwordHash;
    let nextTokenVersion = user.tokenVersion ?? 1;
    let passwordChanged = false;

    if (typeof body.newPassword === "string" && body.newPassword.length > 0) {
      if (body.newPassword.length < 6 || body.newPassword.length > 128) {
        return NextResponse.json({ error: "weak_password" }, { status: 400 });
      }
      if (
        !body.currentPassword ||
        body.currentPassword.length > 128 ||
        !verifyPassword(body.currentPassword, user.passwordHash)
      ) {
        return NextResponse.json(
          { error: "wrong_current_password" },
          { status: 403 }
        );
      }
      nextPasswordHash = hashPassword(body.newPassword);
      nextTokenVersion += 1;
      passwordChanged = true;
    }

    let nextAvatarUrl = user.avatarUrl;
    if ("avatarUrl" in body) {
      const validated = validateAvatarUrl(body.avatarUrl);
      if (validated === undefined) {
        return NextResponse.json({ error: "invalid_avatar" }, { status: 400 });
      }
      nextAvatarUrl = validated || undefined;
    }

    db.users[idx] = {
      ...user,
      username: nextUsername,
      passwordHash: nextPasswordHash,
      tokenVersion: nextTokenVersion,
      avatarUrl: nextAvatarUrl,
      initials:
        (body.initials ?? user.initials).trim().slice(0, 3) || user.initials,
      accent: typeof body.accent === "string" ? body.accent.slice(0, 60) : user.accent,
      name: {
        ar: (body.nameAr ?? user.name.ar).trim().slice(0, 100) || user.name.ar,
        en: (body.nameEn ?? user.name.en).trim().slice(0, 100) || user.name.en,
      },
      bioRole: {
        ar: (body.roleAr ?? user.bioRole.ar).trim().slice(0, 100),
        en: (body.roleEn ?? user.bioRole.en).trim().slice(0, 100),
      },
      bio: {
        ar: (body.bioAr ?? user.bio.ar).trim().slice(0, 600),
        en: (body.bioEn ?? user.bio.en).trim().slice(0, 600),
      },
    };
    writeDb(db);

    const res = NextResponse.json({ user: toPublicUser(db.users[idx]) });
    if (passwordChanged) {
      // Revoke all older sessions by rotating session token
      const freshToken = createSessionToken(db.users[idx].id, nextTokenVersion);
      res.cookies.set(SESSION_COOKIE_NAME, freshToken, getSessionCookieOptions(req));
    }
    return res;
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
