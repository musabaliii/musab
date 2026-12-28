import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  sanitizeArticleBlocks,
  VALID_CATEGORIES,
  validateSafeImageUrl,
} from "@/lib/security";
import { hydrateArticle, readDb, writeDb } from "@/lib/serverStore";
import type { ArticleBlock } from "@/data/articles";
import type { ArticleCategory } from "@/lib/i18n";

function estimateReadingTime(blocks: ArticleBlock[]): number {
  let words = 0;
  for (const b of blocks) {
    if (b.type === "paragraph" || b.type === "heading" || b.type === "quote") {
      words += Math.max(
        b.text.ar.split(/\s+/).filter(Boolean).length,
        b.text.en.split(/\s+/).filter(Boolean).length
      );
    } else if (b.type === "callout") {
      words += Math.max(
        b.text.ar.split(/\s+/).filter(Boolean).length,
        b.text.en.split(/\s+/).filter(Boolean).length
      );
    } else if (b.type === "list") {
      words += Math.max(
        b.items.ar.join(" ").split(/\s+/).filter(Boolean).length,
        b.items.en.join(" ").split(/\s+/).filter(Boolean).length
      );
    }
  }
  return Math.max(1, Math.round(words / 180));
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const db = readDb();
  const article = db.articles.find((a) => a.slug === slug);
  if (!article) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  if (article.status !== "published") {
    const user = await getCurrentUser();
    if (!user || (user.role !== "admin" && user.id !== article.authorId)) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
  }
  return NextResponse.json({ article: hydrateArticle(article, db.users) });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { slug } = await context.params;
  const db = readDb();
  const idx = db.articles.findIndex((a) => a.slug === slug);
  if (idx === -1) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const existing = db.articles[idx];
  if (user.role !== "admin" && existing.authorId !== user.id) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  try {
    const body = (await req.json()) as {
      titleAr?: string;
      titleEn?: string;
      subtitleAr?: string;
      subtitleEn?: string;
      excerptAr?: string;
      excerptEn?: string;
      category?: string;
      coverImage?: string;
      tagsAr?: string[];
      tagsEn?: string[];
      blocks?: unknown;
      status?: "published" | "draft";
      featured?: boolean;
    };

    const sanitizedBlocks = body.blocks
      ? sanitizeArticleBlocks(body.blocks)
      : [];
    const nextBlocks =
      sanitizedBlocks.length > 0 ? sanitizedBlocks : existing.blocks;

    const nextFeatured =
      user.role === "admin" && typeof body.featured === "boolean"
        ? body.featured
        : existing.featured;

    if (user.role === "admin" && body.featured === true) {
      db.articles = db.articles.map((a) => ({ ...a, featured: false }));
    }

    const nextCategory = VALID_CATEGORIES.includes(
      body.category as ArticleCategory
    )
      ? (body.category as ArticleCategory)
      : existing.category;

    const safeCover =
      body.coverImage !== undefined
        ? validateSafeImageUrl(body.coverImage) || existing.coverImage
        : existing.coverImage;

    const updatedTitleAr =
      (body.titleAr ?? existing.title.ar).trim().slice(0, 220) || existing.title.ar;
    const updatedTitleEn =
      (body.titleEn ?? existing.title.en).trim().slice(0, 220) || existing.title.en;

    db.articles[idx] = {
      ...existing,
      category: nextCategory,
      featured: nextFeatured,
      status: body.status === "draft" ? "draft" : body.status === "published" ? "published" : existing.status,
      updatedAt: new Date().toISOString(),
      readingTime: estimateReadingTime(nextBlocks),
      coverImage: safeCover,
      tags: {
        ar: Array.isArray(body.tagsAr)
          ? body.tagsAr.slice(0, 12).map((t) => String(t).trim().slice(0, 40)).filter(Boolean)
          : existing.tags.ar,
        en: Array.isArray(body.tagsEn)
          ? body.tagsEn.slice(0, 12).map((t) => String(t).trim().slice(0, 40)).filter(Boolean)
          : existing.tags.en,
      },
      title: { ar: updatedTitleAr, en: updatedTitleEn },
      subtitle: {
        ar: (body.subtitleAr ?? existing.subtitle.ar).trim().slice(0, 400),
        en: (body.subtitleEn ?? existing.subtitle.en).trim().slice(0, 400),
      },
      excerpt: {
        ar: (body.excerptAr ?? existing.excerpt.ar).trim().slice(0, 600),
        en: (body.excerptEn ?? existing.excerpt.en).trim().slice(0, 600),
      },
      coverAlt: { ar: updatedTitleAr, en: updatedTitleEn },
      blocks: nextBlocks,
    };

    writeDb(db);
    return NextResponse.json({
      article: hydrateArticle(db.articles[idx], db.users),
    });
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { slug } = await context.params;
  const db = readDb();
  const idx = db.articles.findIndex((a) => a.slug === slug);
  if (idx === -1) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  if (user.role !== "admin" && db.articles[idx].authorId !== user.id) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  db.articles.splice(idx, 1);
  writeDb(db);
  return NextResponse.json({ ok: true });
}
