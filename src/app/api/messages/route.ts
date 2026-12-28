import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { checkRateLimit, getClientIp, isValidEmail } from "@/lib/security";
import { readDb, writeDb } from "@/lib/serverStore";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const db = readDb();
  const messages = [...db.messages].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
  return NextResponse.json({
    messages,
    recipientEmail: db.settings.contactEmail,
  });
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "rate_limited", retryAfterSec: limit.retryAfterSec },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      subject?: string;
      message?: string;
    };

    const name = (body.name ?? "").trim().slice(0, 120);
    const email = (body.email ?? "").trim();
    const subject =
      (body.subject ?? "").trim().slice(0, 200) || "رسالة من صفحة اتصل بنا";
    const message = (body.message ?? "").trim().slice(0, 4000);

    if (!name || !message || !isValidEmail(email)) {
      return NextResponse.json({ error: "invalid_input" }, { status: 400 });
    }

    const db = readDb();
    const entry = {
      id: "msg-" + crypto.randomBytes(4).toString("hex"),
      name,
      email: email.toLowerCase(),
      subject,
      message,
      recipientEmail: db.settings.contactEmail,
      read: false,
      createdAt: new Date().toISOString(),
    };

    db.messages.unshift(entry);
    if (db.messages.length > 500) {
      db.messages = db.messages.slice(0, 500);
    }
    writeDb(db);

    return NextResponse.json(
      { ok: true, id: entry.id, recipientEmail: db.settings.contactEmail },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  try {
    const body = (await req.json()) as { id?: string; read?: boolean };
    const db = readDb();
    const idx = db.messages.findIndex((m) => m.id === body.id);
    if (idx === -1) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    db.messages[idx].read = Boolean(body.read);
    writeDb(db);
    return NextResponse.json({ message: db.messages[idx] });
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "missing_id" }, { status: 400 });
  }
  const db = readDb();
  db.messages = db.messages.filter((m) => m.id !== id);
  writeDb(db);
  return NextResponse.json({ ok: true });
}
