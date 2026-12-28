import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isValidEmail, isValidHexColor } from "@/lib/security";
import { readDb, writeDb } from "@/lib/serverStore";
import type {
  FontScalePreset,
  LayoutMode,
  RadiusPreset,
  SiteSettings,
  SiteStyleId,
  ThemePresetId,
  TickerSpeed,
} from "@/lib/types";

const VALID_LAYOUTS: LayoutMode[] = [
  "glass-showcase",
  "magazine-broadsheet",
  "minimal-stream",
  "bento-mosaic",
  "residia-architectural",
  "cartivelle-gallery",
];

const VALID_STYLES: SiteStyleId[] = [
  "porcelain",
  "editorial-paper",
  "midnight-gold",
  "ocean-breeze",
  "rose-atelier",
  "monochrome-swiss",
];
const VALID_PRESETS: ThemePresetId[] = ["amber", "emerald", "ocean", "crimson", "violet"];
const VALID_RADII: RadiusPreset[] = ["sharp", "rounded", "soft"];
const VALID_SCALES: FontScalePreset[] = ["compact", "comfortable", "spacious"];
const VALID_SPEEDS: TickerSpeed[] = ["slow", "normal", "fast"];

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
            ar: patch.siteName.ar?.trim().slice(0, 60) || cur.siteName.ar,
            en: patch.siteName.en?.trim().slice(0, 60) || cur.siteName.en,
          }
        : cur.siteName,
      siteTagline: patch.siteTagline
        ? {
            ar: patch.siteTagline.ar?.trim().slice(0, 200) || cur.siteTagline.ar,
            en: patch.siteTagline.en?.trim().slice(0, 200) || cur.siteTagline.en,
          }
        : cur.siteTagline,
      designerCredit: patch.designerCredit
        ? {
            ar: patch.designerCredit.ar?.trim().slice(0, 100) || cur.designerCredit.ar,
            en: patch.designerCredit.en?.trim().slice(0, 100) || cur.designerCredit.en,
          }
        : cur.designerCredit,
      contactOwnerName: patch.contactOwnerName
        ? {
            ar: patch.contactOwnerName.ar?.trim().slice(0, 80) || cur.contactOwnerName.ar,
            en: patch.contactOwnerName.en?.trim().slice(0, 80) || cur.contactOwnerName.en,
          }
        : cur.contactOwnerName,
      contactPhone:
        typeof patch.contactPhone === "string" &&
        /^[+\d\s()-]{6,25}$/.test(patch.contactPhone.trim())
          ? patch.contactPhone.trim()
          : cur.contactPhone,
      contactEmail: isValidEmail(patch.contactEmail)
        ? patch.contactEmail.trim()
        : cur.contactEmail,
      layoutMode: VALID_LAYOUTS.includes(patch.layoutMode as LayoutMode)
        ? (patch.layoutMode as LayoutMode)
        : cur.layoutMode ?? "glass-showcase",
      siteStyle: VALID_STYLES.includes(patch.siteStyle as SiteStyleId)
        ? (patch.siteStyle as SiteStyleId)
        : cur.siteStyle ?? "porcelain",
      themePreset: VALID_PRESETS.includes(patch.themePreset as ThemePresetId)
        ? (patch.themePreset as ThemePresetId)
        : cur.themePreset,
      accentLight: isValidHexColor(patch.accentLight)
        ? patch.accentLight.trim()
        : cur.accentLight,
      accentDark: isValidHexColor(patch.accentDark)
        ? patch.accentDark.trim()
        : cur.accentDark,
      secondaryLight: isValidHexColor(patch.secondaryLight)
        ? patch.secondaryLight.trim()
        : cur.secondaryLight,
      secondaryDark: isValidHexColor(patch.secondaryDark)
        ? patch.secondaryDark.trim()
        : cur.secondaryDark,
      radiusPreset: VALID_RADII.includes(patch.radiusPreset as RadiusPreset)
        ? (patch.radiusPreset as RadiusPreset)
        : cur.radiusPreset,
      fontScale: VALID_SCALES.includes(patch.fontScale as FontScalePreset)
        ? (patch.fontScale as FontScalePreset)
        : cur.fontScale,
      showTicker:
        typeof patch.showTicker === "boolean"
          ? patch.showTicker
          : cur.showTicker,
      tickerSpeed: VALID_SPEEDS.includes(patch.tickerSpeed as TickerSpeed)
        ? (patch.tickerSpeed as TickerSpeed)
        : cur.tickerSpeed,
      tickerLabel: patch.tickerLabel
        ? {
            ar: patch.tickerLabel.ar?.trim().slice(0, 60) || cur.tickerLabel.ar,
            en: patch.tickerLabel.en?.trim().slice(0, 60) || cur.tickerLabel.en,
          }
        : cur.tickerLabel,
    };

    writeDb(db);
    return NextResponse.json({ settings: db.settings });
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
