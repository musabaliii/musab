import crypto from "crypto";
import type { ArticleBlock } from "@/data/articles";
import type { ArticleCategory } from "@/lib/i18n";

// Bounded in-memory sliding-window rate limiter with automatic pruning
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
const MAX_BUCKETS = 5000;

export function checkRateLimit(
  bucketKey: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();

  if (rateBuckets.size > MAX_BUCKETS) {
    for (const [k, v] of rateBuckets.entries()) {
      if (v.resetAt <= now) rateBuckets.delete(k);
    }
  }

  const existing = rateBuckets.get(bucketKey);
  if (!existing || existing.resetAt <= now) {
    rateBuckets.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = req.headers.get("x-real-ip")?.trim();
  return (fwd || realIp || "local").slice(0, 64);
}

export function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isValidHexColor(val: unknown): val is string {
  return typeof val === "string" && /^#[0-9a-fA-F]{6}$/.test(val.trim());
}

export function isValidEmail(val: unknown): val is string {
  return (
    typeof val === "string" &&
    val.trim().length <= 160 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())
  );
}

export function validateSafeImageUrl(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/images/") && !trimmed.includes("..")) {
    return trimmed;
  }
  if (/^https:\/\//i.test(trimmed) && trimmed.length <= 1000) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "https:") return parsed.toString();
    } catch {
      return undefined;
    }
  }
  if (
    /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(trimmed) &&
    trimmed.length <= 2_200_000
  ) {
    return trimmed;
  }
  return undefined;
}

export const VALID_CATEGORIES: ArticleCategory[] = [
  "technology",
  "design",
  "culture",
  "productivity",
];

function clampStr(val: unknown, maxLen: number): string {
  return typeof val === "string" ? val.trim().slice(0, maxLen) : "";
}

export function sanitizeArticleBlocks(raw: unknown): ArticleBlock[] {
  if (!Array.isArray(raw)) return [];
  const result: ArticleBlock[] = [];

  for (const item of raw.slice(0, 60)) {
    if (!item || typeof item !== "object") continue;
    const b = item as Record<string, unknown>;
    const type = b.type;

    if (type === "heading") {
      const text = (b.text ?? {}) as Record<string, unknown>;
      const ar = clampStr(text.ar, 300);
      const en = clampStr(text.en, 300);
      if (!ar && !en) continue;
      const id =
        clampStr(b.id, 64).replace(/[^a-zA-Z0-9_-]/g, "") ||
        `section-${result.length + 1}`;
      result.push({ type: "heading", id, text: { ar: ar || en, en: en || ar } });
    } else if (type === "paragraph") {
      const text = (b.text ?? {}) as Record<string, unknown>;
      const ar = clampStr(text.ar, 8000);
      const en = clampStr(text.en, 8000);
      if (!ar && !en) continue;
      result.push({ type: "paragraph", text: { ar: ar || en, en: en || ar } });
    } else if (type === "quote") {
      const text = (b.text ?? {}) as Record<string, unknown>;
      const ar = clampStr(text.ar, 2000);
      const en = clampStr(text.en, 2000);
      if (!ar && !en) continue;
      const citeObj = b.cite as Record<string, unknown> | undefined;
      const citeAr = citeObj ? clampStr(citeObj.ar, 200) : "";
      const citeEn = citeObj ? clampStr(citeObj.en, 200) : "";
      result.push({
        type: "quote",
        text: { ar: ar || en, en: en || ar },
        ...(citeAr || citeEn
          ? { cite: { ar: citeAr || citeEn, en: citeEn || citeAr } }
          : {}),
      });
    } else if (type === "callout") {
      const title = (b.title ?? {}) as Record<string, unknown>;
      const text = (b.text ?? {}) as Record<string, unknown>;
      const ar = clampStr(text.ar, 3000);
      const en = clampStr(text.en, 3000);
      if (!ar && !en) continue;
      result.push({
        type: "callout",
        title: {
          ar: clampStr(title.ar, 200) || "ملاحظة",
          en: clampStr(title.en, 200) || "Note",
        },
        text: { ar: ar || en, en: en || ar },
      });
    } else if (type === "list") {
      const items = (b.items ?? {}) as Record<string, unknown>;
      const arList = Array.isArray(items.ar)
        ? items.ar.slice(0, 30).map((s) => clampStr(s, 500)).filter(Boolean)
        : [];
      const enList = Array.isArray(items.en)
        ? items.en.slice(0, 30).map((s) => clampStr(s, 500)).filter(Boolean)
        : [];
      if (arList.length === 0 && enList.length === 0) continue;
      result.push({
        type: "list",
        items: {
          ar: arList.length > 0 ? arList : enList,
          en: enList.length > 0 ? enList : arList,
        },
      });
    }
  }

  return result;
}
