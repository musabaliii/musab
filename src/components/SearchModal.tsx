"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { getAuthor } from "@/data/articles";
import type { StoredArticle } from "@/lib/types";
import {
  categories,
  getCategoryLabel,
  getDictionary,
  type Lang,
} from "@/lib/i18n";
import { ClockIcon, CloseIcon, SearchIcon } from "@/components/Icons";

interface SearchModalProps {
  lang: Lang;
  articles: StoredArticle[];
  open: boolean;
  onClose: () => void;
}

export function SearchModal({ lang, articles, open, onClose }: SearchModalProps) {
  const dict = getDictionary(lang);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    const timer = setTimeout(() => inputRef.current?.focus(), 20);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return articles.slice(0, 5);
    return articles.filter((article) => {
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
  }, [query, articles, lang]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-20 backdrop-blur-xs sm:pt-28"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={dict.nav.search}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3.5">
          <SearchIcon className="h-4.5 w-4.5 shrink-0 text-[var(--text-muted)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.searchModal.placeholder}
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none sm:text-base"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.nav.closeMenu}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3">
          <div className="mb-3 px-2">
            <p className="mb-2 text-[11px] font-medium text-[var(--text-muted)]">
              {dict.searchModal.quickTopics}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {categories
                .filter((c) => c.id !== "all")
                .map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/${lang}/articles?category=${cat.id}`}
                    onClick={onClose}
                    className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {cat[lang]}
                  </Link>
                ))}
            </div>
          </div>

          <div className="px-2 pb-1">
            <p className="mb-2 text-[11px] font-medium text-[var(--text-muted)]">
              {dict.searchModal.articlesLabel} ({results.length})
            </p>
            {results.length === 0 ? (
              <p className="py-8 text-center text-sm text-[var(--text-muted)]">
                {dict.searchModal.noResults}
              </p>
            ) : (
              <ul className="space-y-1">
                {results.map((article) => (
                  <li key={article.slug}>
                    <Link
                      href={`/${lang}/articles/${article.slug}`}
                      onClick={onClose}
                      className="flex items-center gap-3.5 rounded-xl p-2 transition-colors hover:bg-[var(--surface-elevated)]"
                    >
                      <img
                        src={article.coverImage}
                        alt={article.coverAlt[lang]}
                        className="h-12 w-16 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                          {article.title[lang]}
                        </p>
                        <div className="mt-1 flex items-center gap-2 text-xs text-[var(--text-muted)]">
                          <span>{getCategoryLabel(article.category, lang)}</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            <ClockIcon className="h-3 w-3" />
                            {article.readingTime} {dict.home.minRead}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--bg)]/60 px-4 py-2 text-[11px] text-[var(--text-muted)]">
          <span>{dict.searchModal.hint}</span>
          <span>{dict.searchModal.escClose}</span>
        </div>
      </div>
    </div>
  );
}
