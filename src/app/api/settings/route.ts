import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/serverStore";
import type { SiteSettings } from "@/lib/types";

export async function GET() {
  const db = readDb();
  return NextResponse.json({ settings: db.settings });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  try {
    const patch = (await req.json()) as Partial<SiteSettings>;
    const db = readDb();
    const cur = db.settings;

    db.settings = {
      ...cur,
      siteName: patch.siteName
        ? {
            ar: patch.siteName.ar?.trim() || cur.siteName.ar,
            en: patch.siteName.en?.trim() || cur.siteName.en,
          }
        : cur.siteName,
      siteTagline: patch.siteTagline
        ? {
            ar: patch.siteTagline.ar?.trim() || cur.siteTagline.ar,
            en: patch.siteTagline.en?.trim() || cur.siteTagline.en,
          }
        : cur.siteTagline,
      designerCredit: patch.designerCredit
        ? {
            ar: patch.designerCredit.ar?.trim() || cur.designerCredit.ar,
            en: patch.designerCredit.en?.trim() || cur.designerCredit.en,
          }
        : cur.designerCredit,
      contactOwnerName: patch.contactOwnerName
        ? {
            ar: patch.contactOwnerName.ar?.trim() || cur.contactOwnerName.ar,
            en: patch.contactOwnerName.en?.trim() || cur.contactOwnerName.en,
          }
        : cur.contactOwnerName,
      contactPhone:
        typeof patch.contactPhone === "string" &&
        patch.contactPhone.trim().length >= 6
          ? patch.contactPhone.trim()
          : cur.contactPhone,
      contactEmail:
        typeof patch.contactEmail === "string" &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patch.contactEmail.trim())
          ? patch.contactEmail.trim()
          : cur.contactEmail,
      themePreset: patch.themePreset ?? cur.themePreset,
      accentLight: patch.accentLight ?? cur.accentLight,
      accentDark: patch.accentDark ?? cur.accentDark,
      secondaryLight: patch.secondaryLight ?? cur.secondaryLight,
      secondaryDark: patch.secondaryDark ?? cur.secondaryDark,
      radiusPreset: patch.radiusPreset ?? cur.radiusPreset,
      fontScale: patch.fontScale ?? cur.fontScale,
      showTicker:
        typeof patch.showTicker === "boolean"
          ? patch.showTicker
          : cur.showTicker,
      tickerSpeed: patch.tickerSpeed ?? cur.tickerSpeed,
      tickerLabel: patch.tickerLabel
        ? {
            ar: patch.tickerLabel.ar?.trim() || cur.tickerLabel.ar,
            en: patch.tickerLabel.en?.trim() || cur.tickerLabel.en,
          }
        : cur.tickerLabel,
    };

    writeDb(db);
    return NextResponse.json({ settings: db.settings });
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
