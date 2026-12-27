import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser, validateAvatarUrl } from "@/lib/auth";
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

    // Username change check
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

    // Password change check (requires current password)
    let nextPasswordHash = user.passwordHash;
    if (typeof body.newPassword === "string" && body.newPassword.length > 0) {
      if (body.newPassword.length < 6) {
        return NextResponse.json({ error: "weak_password" }, { status: 400 });
      }
      if (
        !body.currentPassword ||
        !verifyPassword(body.currentPassword, user.passwordHash)
      ) {
        return NextResponse.json(
          { error: "wrong_current_password" },
          { status: 403 }
        );
      }
      nextPasswordHash = hashPassword(body.newPassword);
    }

    // Avatar photo validation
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
      avatarUrl: nextAvatarUrl,
      initials:
        (body.initials ?? user.initials).trim().slice(0, 3) || user.initials,
      accent: body.accent ?? user.accent,
      name: {
        ar: (body.nameAr ?? user.name.ar).trim() || user.name.ar,
        en: (body.nameEn ?? user.name.en).trim() || user.name.en,
      },
      bioRole: {
        ar: (body.roleAr ?? user.bioRole.ar).trim(),
        en: (body.roleEn ?? user.bioRole.en).trim(),
      },
      bio: {
        ar: (body.bioAr ?? user.bio.ar).trim(),
        en: (body.bioEn ?? user.bio.en).trim(),
      },
    };
    writeDb(db);

    return NextResponse.json({ user: toPublicUser(db.users[idx]) });
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
