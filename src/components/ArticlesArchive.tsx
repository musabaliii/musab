"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getAuthor } from "@/data/articles";
import type { StoredArticle } from "@/lib/types";
import {
  categories,
  getCategoryLabel,
  getDictionary,
  type CategoryId,
  type Lang,
} from "@/lib/i18n";
import { useBookmarks } from "@/components/BookmarksProvider";
import { ArticleCard } from "@/components/ArticleCard";
import {
  BookmarkIcon,
  GridIcon,
  ListIcon,
  SearchIcon,
} from "@/components/Icons";

type SortOption = "latest" | "popular" | "shortest";

export function ArticlesArchive({
  lang,
  articles,
}: {
  lang: Lang;
  articles: StoredArticle[];
}) {
  const dict = getDictionary(lang);
  const searchParams = useSearchParams();
  const { savedSlugs, isSaved } = useBookmarks();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryId>("all");
  const [sortBy, setSortBy] = useState<SortOption>("latest");
  const [savedOnly, setSavedOnly] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  useEffect(() => {
    const paramCat = searchParams.get("category");
    if (paramCat && categories.some((c) => c.id === paramCat)) {
      setCategory(paramCat as CategoryId);
    }
    const paramSaved = searchParams.get("saved");
    if (paramSaved === "1") {
      setSavedOnly(true);
    }
  }, [searchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = articles.filter((article) => {
      if (category !== "all" && article.category !== category) return false;
      if (savedOnly && !isSaved(article.slug)) return false;
      if (!q) return true;
      const author = article.authorSnapshot ?? getAuthor(article.authorId);
      const haystack = [
        article.title.ar,
        article.title.en,
        article.excerpt.ar,
        article.excerpt.en,
        ...article.tags.ar,
        ...article.tags.en,
        author.name.ar,
        author.name.en,
        getCategoryLabel(article.category, lang),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    const sorted = [...list];
    if (sortBy === "latest") {
      sorted.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    } else if (sortBy === "popular") {
      sorted.sort((a, b) => b.views - a.views);
    } else {
      sorted.sort((a, b) => a.readingTime - b.readingTime);
    }
    return sorted;
  }, [articles, query, category, sortBy, savedOnly, savedSlugs, lang, isSaved]);

  const resetFilters = () => {
    setQuery("");
    setCategory("all");
    setSortBy("latest");
    setSavedOnly(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-[var(--accent)]">
          {dict.archive.eyebrow}
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-[var(--text-primary)] sm:text-5xl">
          {dict.archive.title}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          {dict.archive.subtitle}
        </p>
      </div>

      {/* Controls Bar */}
      <div className="themed-card mt-10 space-y-4 border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute top-1/2 start-4 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={dict.archive.searchPlaceholder}
              className="h-11 w-full rounded-full border border-[var(--border)] bg-[var(--bg)] ps-11 pe-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex h-11 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 text-xs text-[var(--text-muted)]">
              <span>{dict.archive.sortLabel}:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent text-sm font-medium text-[var(--text-primary)] focus:outline-none"
              >
                <option value="latest">{dict.archive.sortLatest}</option>
                <option value="popular">{dict.archive.sortPopular}</option>
                <option value="shortest">{dict.archive.sortShortest}</option>
              </select>
            </label>

            <button
              type="button"
              onClick={() => setSavedOnly((prev) => !prev)}
              className={`inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm transition-colors ${
                savedOnly
                  ? "border-[var(--accent)] bg-[var(--accent)]/12 font-medium text-[var(--accent)]"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <BookmarkIcon className="h-4 w-4" filled={savedOnly} />
              <span>{dict.archive.savedOnly}</span>
              <span className="text-xs opacity-75">({savedSlugs.length})</span>
            </button>

            <div className="flex h-11 items-center rounded-full border border-[var(--border)] bg-[var(--bg)] p-1">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label={dict.archive.gridView}
                title={dict.archive.gridView}
                className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                  viewMode === "grid"
                    ? "bg-[var(--surface-elevated)] text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <GridIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-label={dict.archive.listView}
                title={dict.archive.listView}
                className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                  viewMode === "list"
                    ? "bg-[var(--surface-elevated)] text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <ListIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg)]"
                      : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:border-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {cat[lang]}
                </button>
              );
            })}
          </div>
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {dict.archive.resultsCount(filtered.length)}
          </p>
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="themed-card mt-12 border border-dashed border-[var(--border)] bg-[var(--surface)]/50 px-6 py-20 text-center">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {dict.archive.emptyTitle}
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {dict.archive.emptySubtitle}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 rounded-full bg-[var(--text-primary)] px-6 py-2.5 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
          >
            {dict.archive.resetFilters}
          </button>
        </div>
      ) : viewMode === "grid" ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article) => (
            <ArticleCard key={article.slug} article={article} lang={lang} />
          ))}
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {filtered.map((article) => (
            <ArticleCard
              key={article.slug}
              article={article}
              lang={lang}
              variant="list"
            />
          ))}
        </div>
      )}
    </div>
  );
}
