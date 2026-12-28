import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser, validateAvatarUrl } from "@/lib/auth";
import {
  getEncryptionStatus,
  hashPassword,
  readDb,
  writeDb,
} from "@/lib/serverStore";
import { normalizeUsername, toPublicUser } from "@/lib/types";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const db = readDb();
  const users = db.users.map((u) => ({
    ...toPublicUser(u),
    articleCount: db.articles.filter((a) => a.authorId === u.id).length,
  }));
  return NextResponse.json({
    users,
    security: getEncryptionStatus(),
  });
}

export async function PATCH(req: NextRequest) {
  const current = await getCurrentUser();
  if (!current || current.role !== "admin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  try {
    const body = (await req.json()) as {
      id?: string;
      role?: "admin" | "author";
      username?: string;
      newPassword?: string;
      avatarUrl?: string;
    };
    if (!body.id) {
      return NextResponse.json({ error: "invalid_input" }, { status: 400 });
    }
    const db = readDb();
    const idx = db.users.findIndex((u) => u.id === body.id);
    if (idx === -1) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    const target = db.users[idx];
    let invalidateSessions = false;

    if (body.role === "admin" || body.role === "author") {
      if (target.id === current.id && body.role !== "admin") {
        return NextResponse.json({ error: "cannot_demote_self" }, { status: 400 });
      }
      if (target.role !== body.role) {
        target.role = body.role;
        invalidateSessions = true;
      }
    }

    if (typeof body.username === "string" && body.username.trim()) {
      const candidate = normalizeUsername(body.username);
      if (candidate.length < 3) {
        return NextResponse.json({ error: "invalid_username" }, { status: 400 });
      }
      const taken = db.users.some(
        (u) => u.id !== target.id && u.username.toLowerCase() === candidate
      );
      if (taken) {
        return NextResponse.json({ error: "username_exists" }, { status: 409 });
      }
      target.username = candidate;
    }

    if (typeof body.newPassword === "string" && body.newPassword.length > 0) {
      if (body.newPassword.length < 6 || body.newPassword.length > 128) {
        return NextResponse.json({ error: "weak_password" }, { status: 400 });
      }
      target.passwordHash = hashPassword(body.newPassword);
      invalidateSessions = true;
    }

    if (invalidateSessions) {
      target.tokenVersion = (target.tokenVersion ?? 1) + 1;
    }

    if ("avatarUrl" in body) {
      const validated = validateAvatarUrl(body.avatarUrl);
      if (validated !== undefined) {
        target.avatarUrl = validated || undefined;
      }
    }

    db.users[idx] = target;
    writeDb(db);
    return NextResponse.json({ user: toPublicUser(db.users[idx]) });
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const current = await getCurrentUser();
  if (!current || current.role !== "admin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id || id === current.id) {
    return NextResponse.json({ error: "invalid_id" }, { status: 400 });
  }
  const db = readDb();
  db.users = db.users.filter((u) => u.id !== id);
  writeDb(db);
  return NextResponse.json({ ok: true });
}
