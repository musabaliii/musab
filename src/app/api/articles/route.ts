import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { hydrateArticle, readDb, writeDb } from "@/lib/serverStore";
import { buildSlug, type StoredArticle, userToAuthor } from "@/lib/types";
import type { ArticleBlock } from "@/data/articles";
import type { ArticleCategory } from "@/lib/i18n";

const VALID_CATEGORIES: ArticleCategory[] = [
  "technology",
  "design",
  "culture",
  "productivity",
];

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

export async function GET(req: NextRequest) {
  const mine = req.nextUrl.searchParams.get("mine") === "1";
  const all = req.nextUrl.searchParams.get("all") === "1";
  const db = readDb();

  if (mine) {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    const list = db.articles
      .filter((a) => a.authorId === user.id)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
      .map((a) => hydrateArticle(a, db.users));
    return NextResponse.json({ articles: list });
  }

  if (all) {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
    const list = db.articles
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
      .map((a) => hydrateArticle(a, db.users));
    return NextResponse.json({ articles: list });
  }

  const published = db.articles
    .filter((a) => a.status === "published")
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .map((a) => hydrateArticle(a, db.users));
  return NextResponse.json({ articles: published });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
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
      blocks?: ArticleBlock[];
      status?: "published" | "draft";
      featured?: boolean;
    };

    const titleAr = (body.titleAr ?? "").trim();
    const titleEn = (body.titleEn ?? "").trim();
    if (!titleAr && !titleEn) {
      return NextResponse.json({ error: "missing_title" }, { status: 400 });
    }

    const category: ArticleCategory = VALID_CATEGORIES.includes(
      body.category as ArticleCategory
    )
      ? (body.category as ArticleCategory)
      : "technology";

    const blocks: ArticleBlock[] =
      Array.isArray(body.blocks) && body.blocks.length > 0
        ? body.blocks
        : [
            {
              type: "paragraph",
              text: {
                ar: (body.excerptAr ?? titleAr).trim(),
                en: (body.excerptEn ?? titleEn).trim(),
              },
            },
          ];

    const finalTitleAr = titleAr || titleEn;
    const finalTitleEn = titleEn || titleAr;
    const slug = buildSlug(finalTitleEn);
    const today = new Date().toISOString().slice(0, 10);

    const db = readDb();
    const featured = user.role === "admin" && Boolean(body.featured);
    if (featured) {
      db.articles = db.articles.map((a) => ({ ...a, featured: false }));
    }

    const newArticle: StoredArticle = {
      slug,
      category,
      featured,
      status: body.status === "draft" ? "draft" : "published",
      publishedAt: today,
      updatedAt: new Date().toISOString(),
      readingTime: estimateReadingTime(blocks),
      views: 1,
      coverImage: (body.coverImage ?? "").trim() || "/images/quiet-software.jpg",
      authorId: user.id,
      authorSnapshot: userToAuthor(user),
      tags: {
        ar: (body.tagsAr ?? []).map((t) => t.trim()).filter(Boolean),
        en: (body.tagsEn ?? []).map((t) => t.trim()).filter(Boolean),
      },
      title: { ar: finalTitleAr, en: finalTitleEn },
      subtitle: {
        ar: (body.subtitleAr ?? "").trim() || finalTitleAr,
        en: (body.subtitleEn ?? "").trim() || finalTitleEn,
      },
      excerpt: {
        ar:
          (body.excerptAr ?? "").trim() ||
          (body.subtitleAr ?? "").trim() ||
          finalTitleAr,
        en:
          (body.excerptEn ?? "").trim() ||
          (body.subtitleEn ?? "").trim() ||
          finalTitleEn,
      },
      coverAlt: { ar: finalTitleAr, en: finalTitleEn },
      blocks,
    };

    db.articles.unshift(newArticle);
    writeDb(db);

    return NextResponse.json(
      { article: hydrateArticle(newArticle, db.users) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
