"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { categories, type ArticleCategory, type Lang } from "@/lib/i18n";
import { COVER_IMAGE_OPTIONS, type StoredArticle } from "@/lib/types";
import type { ArticleBlock } from "@/data/articles";
import { useAuth } from "@/components/AuthProvider";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  PlusIcon,
  StarIcon,
  TrashIcon,
} from "@/components/Icons";

interface EditableBlock {
  id: string;
  type: "paragraph" | "heading" | "quote" | "callout" | "list";
  ar: string;
  en: string;
  titleAr?: string;
  titleEn?: string;
}

function fromArticleBlocks(blocks: ArticleBlock[]): EditableBlock[] {
  return blocks.map((b, idx) => {
    const id = `blk-${idx}-${Date.now()}`;
    if (b.type === "heading") {
      return { id, type: "heading", ar: b.text.ar, en: b.text.en };
    }
    if (b.type === "paragraph") {
      return { id, type: "paragraph", ar: b.text.ar, en: b.text.en };
    }
    if (b.type === "quote") {
      return {
        id,
        type: "quote",
        ar: b.text.ar,
        en: b.text.en,
        titleAr: b.cite?.ar ?? "",
        titleEn: b.cite?.en ?? "",
      };
    }
    if (b.type === "callout") {
      return {
        id,
        type: "callout",
        ar: b.text.ar,
        en: b.text.en,
        titleAr: b.title.ar,
        titleEn: b.title.en,
      };
    }
    return {
      id,
      type: "list",
      ar: b.items.ar.join("\n"),
      en: b.items.en.join("\n"),
    };
  });
}

function toArticleBlocks(blocks: EditableBlock[]): ArticleBlock[] {
  return blocks
    .filter((b) => b.ar.trim() || b.en.trim())
    .map((b, idx) => {
      const ar = b.ar.trim() || b.en.trim();
      const en = b.en.trim() || b.ar.trim();
      if (b.type === "heading") {
        const headingId =
          en
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, "")
            .trim()
            .replace(/\s+/g, "-")
            .slice(0, 32) || `section-${idx + 1}`;
        return { type: "heading", id: headingId, text: { ar, en } };
      }
      if (b.type === "quote") {
        const citeAr = (b.titleAr ?? "").trim();
        const citeEn = (b.titleEn ?? "").trim();
        return {
          type: "quote",
          text: { ar, en },
          ...(citeAr || citeEn
            ? { cite: { ar: citeAr || citeEn, en: citeEn || citeAr } }
            : {}),
        };
      }
      if (b.type === "callout") {
        return {
          type: "callout",
          title: {
            ar: (b.titleAr ?? "").trim() || "ملاحظة مهمة",
            en: (b.titleEn ?? "").trim() || "Key Note",
          },
          text: { ar, en },
        };
      }
      if (b.type === "list") {
        const itemsAr = ar
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
        const itemsEn = en
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
        return { type: "list", items: { ar: itemsAr, en: itemsEn } };
      }
      return { type: "paragraph", text: { ar, en } };
    });
}

export function ArticleEditor({ lang }: { lang: Lang }) {
  const isAr = lang === "ar";
  const router = useRouter();
  const searchParams = useSearchParams();
  const editSlug = searchParams.get("edit");
  const { user } = useAuth();

  const [editLang, setEditLang] = useState<"both" | "ar" | "en">(
    isAr ? "ar" : "en"
  );
  const [titleAr, setTitleAr] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [subtitleAr, setSubtitleAr] = useState("");
  const [subtitleEn, setSubtitleEn] = useState("");
  const [excerptAr, setExcerptAr] = useState("");
  const [excerptEn, setExcerptEn] = useState("");
  const [category, setCategory] = useState<ArticleCategory>("technology");
  const [coverImage, setCoverImage] = useState(COVER_IMAGE_OPTIONS[0].url);
  const [tagsAr, setTagsAr] = useState("");
  const [tagsEn, setTagsEn] = useState("");
  const [featured, setFeatured] = useState(false);
  const [blocks, setBlocks] = useState<EditableBlock[]>([
    { id: "blk-start", type: "paragraph", ar: "", en: "" },
  ]);

  const [loadingEdit, setLoadingEdit] = useState(Boolean(editSlug));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedSlug, setSavedSlug] = useState("");

  useEffect(() => {
    if (!editSlug) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/articles/${encodeURIComponent(editSlug)}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          setError(
            isAr
              ? "تعذّر تحميل المقال المطلوب للتعديل."
              : "Could not load the essay for editing."
          );
          return;
        }
        const data = (await res.json()) as { article: StoredArticle };
        if (cancelled) return;
        const a = data.article;
        setTitleAr(a.title.ar);
        setTitleEn(a.title.en);
        setSubtitleAr(a.subtitle.ar);
        setSubtitleEn(a.subtitle.en);
        setExcerptAr(a.excerpt.ar);
        setExcerptEn(a.excerpt.en);
        setCategory(a.category);
        setCoverImage(a.coverImage);
        setTagsAr(a.tags.ar.join(", "));
        setTagsEn(a.tags.en.join(", "));
        setFeatured(Boolean(a.featured));
        setBlocks(fromArticleBlocks(a.blocks));
      } catch {
        setError(isAr ? "حدث خطأ أثناء التحميل." : "Failed to load essay.");
      } finally {
        if (!cancelled) setLoadingEdit(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [editSlug, isAr]);

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-20 text-center sm:px-8">
        <div className="themed-card border border-[var(--border)] bg-[var(--surface)] p-10">
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
            {isAr
              ? "سجّل دخولك للبدء بكتابة مقالة جديدة"
              : "Sign in to write a new essay"}
          </h1>
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            {isAr
              ? "للمحافظة على مقالاتك وإدارتها من لوحة التحكم الخاصة بك، يرجى تسجيل الدخول أو إنشاء حساب مجاني."
              : "Please sign in or create a free account so you can save drafts and edit your essays from your dashboard."}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href={`/${lang}/auth?next=/${lang}/write`}
              className="rounded-full bg-[var(--text-primary)] px-6 py-2.5 text-sm font-medium text-[var(--bg)] hover:opacity-90"
            >
              {isAr ? "تسجيل الدخول" : "Sign In"}
            </Link>
            <Link
              href={`/${lang}/auth?mode=register&next=/${lang}/write`}
              className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-6 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              {isAr ? "إنشاء حساب كاتب" : "Create Writer Account"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const addBlock = (type: EditableBlock["type"]) => {
    setBlocks((prev) => [
      ...prev,
      {
        id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        ar: "",
        en: "",
        titleAr: "",
        titleEn: "",
      },
    ]);
  };

  const updateBlock = (id: string, patch: Partial<EditableBlock>) => {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const removeBlock = (id: string) => {
    setBlocks((prev) =>
      prev.length <= 1 ? prev : prev.filter((b) => b.id !== id)
    );
  };

  const handleSave = async (status: "published" | "draft") => {
    setError("");
    setSavedSlug("");
    if (!titleAr.trim() && !titleEn.trim()) {
      setError(
        isAr
          ? "يرجى إدخال عنوان المقال بالعربية أو الإنجليزية."
          : "Please enter an essay title in Arabic or English."
      );
      return;
    }

    setSaving(true);
    try {
      const payload = {
        titleAr,
        titleEn,
        subtitleAr,
        subtitleEn,
        excerptAr,
        excerptEn,
        category,
        coverImage,
        tagsAr: tagsAr
          .split(/[,،]/)
          .map((t) => t.trim())
          .filter(Boolean),
        tagsEn: tagsEn
          .split(/[,،]/)
          .map((t) => t.trim())
          .filter(Boolean),
        blocks: toArticleBlocks(blocks),
        status,
        featured: user.role === "admin" ? featured : undefined,
      };

      const url = editSlug
        ? `/api/articles/${encodeURIComponent(editSlug)}`
        : "/api/articles";
      const method = editSlug ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        article?: StoredArticle;
        error?: string;
      };
      if (!res.ok || !data.article) {
        setError(
          isAr
            ? "تعذّر حفظ المقال. يرجى المحاولة مرة أخرى."
            : "Failed to save essay. Please try again."
        );
        return;
      }

      setSavedSlug(data.article.slug);
      router.refresh();
    } catch {
      setError(isAr ? "حدث خطأ في الاتصال." : "Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  const BackArrow = isAr ? ArrowRightIcon : ArrowLeftIcon;
  const blockLabels: Record<EditableBlock["type"], { ar: string; en: string }> = {
    paragraph: { ar: "فقرة", en: "Paragraph" },
    heading: { ar: "عنوان فرعي", en: "Heading" },
    quote: { ar: "اقتباس", en: "Quote" },
    callout: { ar: "بطاقة ملاحظة", en: "Callout" },
    list: { ar: "قائمة نقطية", en: "Bullet List" },
  };

  const showAr = editLang === "ar" || editLang === "both";
  const showEn = editLang === "en" || editLang === "both";

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <Link
            href={`/${lang}/dashboard`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <BackArrow className="h-3.5 w-3.5" />
            <span>{isAr ? "العودة إلى لوحة التحكم" : "Back to dashboard"}</span>
          </Link>
          <h1 className="mt-2 text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
            {editSlug
              ? isAr
                ? "تحرير المقال"
                : "Edit Essay"
              : isAr
                ? "كتابة مقالة جديدة"
                : "Write a New Essay"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saving || loadingEdit}
            onClick={() => handleSave("draft")}
            className="h-10 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] disabled:opacity-50"
          >
            {isAr ? "حفظ كمسودة" : "Save Draft"}
          </button>
          <button
            type="button"
            disabled={saving || loadingEdit}
            onClick={() => handleSave("published")}
            className="h-10 rounded-full bg-[var(--accent)] px-6 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {saving
              ? isAr
                ? "جارٍ الحفظ..."
                : "Saving..."
              : editSlug
                ? isAr
                  ? "تحديث ونشر"
                  : "Update & Publish"
                : isAr
                  ? "نشر المقال"
                  : "Publish Essay"}
          </button>
        </div>
      </div>

      {savedSlug && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--accent-secondary)]/30 bg-[var(--accent-secondary)]/10 px-5 py-3.5 text-sm">
          <span className="inline-flex items-center gap-2 font-medium text-[var(--accent-secondary)]">
            <CheckIcon className="h-4 w-4" />
            {isAr ? "تم حفظ المقال بنجاح!" : "Essay saved successfully!"}
          </span>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <Link
              href={`/${lang}/articles/${savedSlug}`}
              className="text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent)]"
            >
              {isAr ? "عرض المقال" : "View Essay"}
            </Link>
            <Link
              href={`/${lang}/dashboard`}
              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {isAr ? "لوحتي" : "My Dashboard"}
            </Link>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-6 rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-3 text-xs font-medium text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {loadingEdit ? (
        <p className="py-16 text-center text-sm text-[var(--text-muted)]">
          {isAr ? "جارٍ تحميل بيانات المقال..." : "Loading essay..."}
        </p>
      ) : (
        <div className="mt-8 space-y-6">
          {/* Language Editing Mode */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface)] p-1 text-xs">
              {(
                [
                  { id: "ar", label: "العربية" },
                  { id: "en", label: "English" },
                  { id: "both", label: isAr ? "اللغتان معًا" : "Both Languages" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setEditLang(tab.id)}
                  className={`rounded-full px-4 py-1.5 font-medium transition-colors ${
                    editLang === tab.id
                      ? "bg-[var(--text-primary)] text-[var(--bg)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {user.role === "admin" && (
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--text-primary)]">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="accent-[var(--accent)]"
                />
                <StarIcon className="h-3.5 w-3.5 text-[var(--accent)]" filled={featured} />
                <span>{isAr ? "تثبيت كمقال العدد الرئيسي" : "Feature as cover story"}</span>
              </label>
            )}
          </div>

          {/* Core Metadata */}
          <div className="themed-card space-y-5 border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
            <div className={`grid gap-4 ${editLang === "both" ? "md:grid-cols-2" : ""}`}>
              {showAr && (
                <div className="space-y-4" dir="rtl">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                      العنوان (بالعربية)
                    </label>
                    <input
                      type="text"
                      value={titleAr}
                      onChange={(e) => setTitleAr(e.target.value)}
                      placeholder="اكتب عنوان المقال الجذاب..."
                      className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-base font-medium text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                      العنوان الفرعي
                    </label>
                    <input
                      type="text"
                      value={subtitleAr}
                      onChange={(e) => setSubtitleAr(e.target.value)}
                      placeholder="سطر توضيحي يمهّد للفكرة الرئيسية..."
                      className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                      ملخص قصير للبطاقة
                    </label>
                    <textarea
                      rows={2}
                      value={excerptAr}
                      onChange={(e) => setExcerptAr(e.target.value)}
                      placeholder="يظهر في الصفحة الرئيسية والأرشيف..."
                      className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {showEn && (
                <div className="space-y-4" dir="ltr">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                      Title (English)
                    </label>
                    <input
                      type="text"
                      value={titleEn}
                      onChange={(e) => setTitleEn(e.target.value)}
                      placeholder="Write a compelling essay title..."
                      className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-base font-medium text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                      Subtitle
                    </label>
                    <input
                      type="text"
                      value={subtitleEn}
                      onChange={(e) => setSubtitleEn(e.target.value)}
                      placeholder="A brief deck introducing your thesis..."
                      className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                      Card Excerpt
                    </label>
                    <textarea
                      rows={2}
                      value={excerptEn}
                      onChange={(e) => setExcerptEn(e.target.value)}
                      placeholder="Shown on the homepage and archive cards..."
                      className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="grid gap-4 border-t border-[var(--border)] pt-5 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? "التصنيف" : "Category"}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ArticleCategory)}
                  className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                >
                  {categories
                    .filter((c) => c.id !== "all")
                    .map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat[lang]}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? "وسوم عربية (مفصولة بفاصلة)" : "Tags (Arabic)"}
                </label>
                <input
                  type="text"
                  value={tagsAr}
                  onChange={(e) => setTagsAr(e.target.value)}
                  placeholder="تقنية, تصميم, قراءة"
                  className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? "وسوم إنجليزية (مفصولة بفاصلة)" : "Tags (English)"}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={tagsEn}
                  onChange={(e) => setTagsEn(e.target.value)}
                  placeholder="Design, Tech, Craft"
                  className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </div>

            {/* Cover Image Picker */}
            <div className="border-t border-[var(--border)] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? "صورة الغلاف (اختر غلافًا أو ألصق رابطًا)" : "Cover Image (pick preset or paste URL)"}
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="https://... or /images/..."
                  className="h-8 w-64 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                {COVER_IMAGE_OPTIONS.map((opt) => {
                  const selected = coverImage === opt.url;
                  return (
                    <button
                      key={opt.url}
                      type="button"
                      onClick={() => setCoverImage(opt.url)}
                      className={`group overflow-hidden rounded-xl border-2 text-start transition-all ${
                        selected
                          ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/25"
                          : "border-transparent opacity-75 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={opt.url}
                        alt={opt[lang]}
                        className="aspect-[16/10] w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Content Blocks Editor */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              {isAr ? "محتوى المقال" : "Essay Content"}
            </h2>

            {blocks.map((block, index) => (
              <div
                key={block.id}
                className="themed-card border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[var(--text-muted)]">
                      #{index + 1}
                    </span>
                    <select
                      value={block.type}
                      onChange={(e) =>
                        updateBlock(block.id, {
                          type: e.target.value as EditableBlock["type"],
                        })
                      }
                      className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] focus:outline-none"
                    >
                      {(Object.keys(blockLabels) as EditableBlock["type"][]).map(
                        (t) => (
                          <option key={t} value={t}>
                            {blockLabels[t][lang]}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeBlock(block.id)}
                    aria-label={isAr ? "حذف الكتلة" : "Remove block"}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-red-500/10 hover:text-red-600"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>

                <div className={`grid gap-3 ${editLang === "both" ? "md:grid-cols-2" : ""}`}>
                  {showAr && (
                    <div className="space-y-2" dir="rtl">
                      {(block.type === "callout" || block.type === "quote") && (
                        <input
                          type="text"
                          value={block.titleAr ?? ""}
                          onChange={(e) =>
                            updateBlock(block.id, { titleAr: e.target.value })
                          }
                          placeholder={
                            block.type === "quote"
                              ? "المصدر أو القائل (اختياري)"
                              : "عنوان الملاحظة"
                          }
                          className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                        />
                      )}
                      <textarea
                        rows={block.type === "heading" ? 1 : 4}
                        value={block.ar}
                        onChange={(e) =>
                          updateBlock(block.id, { ar: e.target.value })
                        }
                        placeholder={
                          block.type === "list"
                            ? "اكتب كل نقطة في سطر منفصل..."
                            : block.type === "heading"
                              ? "عنوان القسم..."
                              : "اكتب النص هنا بالعربية..."
                        }
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm leading-relaxed text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>
                  )}

                  {showEn && (
                    <div className="space-y-2" dir="ltr">
                      {(block.type === "callout" || block.type === "quote") && (
                        <input
                          type="text"
                          value={block.titleEn ?? ""}
                          onChange={(e) =>
                            updateBlock(block.id, { titleEn: e.target.value })
                          }
                          placeholder={
                            block.type === "quote"
                              ? "Source / Attribution (optional)"
                              : "Callout heading"
                          }
                          className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                        />
                      )}
                      <textarea
                        rows={block.type === "heading" ? 1 : 4}
                        value={block.en}
                        onChange={(e) =>
                          updateBlock(block.id, { en: e.target.value })
                        }
                        placeholder={
                          block.type === "list"
                            ? "Enter one bullet item per line..."
                            : block.type === "heading"
                              ? "Section heading..."
                              : "Write your English content here..."
                        }
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm leading-relaxed text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Add block toolbar */}
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)]/50 p-3">
              <span className="px-2 text-xs font-medium text-[var(--text-muted)]">
                {isAr ? "إضافة:" : "Add:"}
              </span>
              {(Object.keys(blockLabels) as EditableBlock["type"][]).map(
                (type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => addBlock(type)}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <PlusIcon className="h-3.5 w-3.5" />
                    <span>{blockLabels[type][lang]}</span>
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
