"use client";

import Link from "next/link";
import { getAuthor } from "@/data/articles";
import type { StoredArticle } from "@/lib/types";
import {
  formatDate,
  getCategoryLabel,
  getDictionary,
  type Lang,
} from "@/lib/i18n";
import { useBookmarks } from "@/components/BookmarksProvider";
import { Avatar } from "@/components/Avatar";
import { BookmarkIcon, ClockIcon } from "@/components/Icons";

interface ArticleCardProps {
  article: StoredArticle;
  lang: Lang;
  variant?: "grid" | "list";
}

export function ArticleCard({
  article,
  lang,
  variant = "grid",
}: ArticleCardProps) {
  const dict = getDictionary(lang);
  const author = article.authorSnapshot ?? getAuthor(article.authorId);
  const { isSaved, toggleSave } = useBookmarks();
  const saved = isSaved(article.slug);

  if (variant === "list") {
    return (
      <article className="themed-card group flex flex-col gap-5 bg-[var(--surface)] p-4 transition-all duration-200 hover:-translate-y-0.5 sm:flex-row sm:items-center sm:p-5">
        <Link
          href={`/${lang}/articles/${article.slug}`}
          className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-2xl bg-[var(--surface-elevated)] sm:w-56"
        >
          <img
            src={article.coverImage}
            alt={article.coverAlt[lang]}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
          <span className="absolute top-2.5 start-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold text-[#111315] shadow-sm backdrop-blur-md">
            {getCategoryLabel(article.category, lang)}
          </span>
        </Link>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="mb-2 flex items-center justify-between gap-2">
            <time
              dateTime={article.publishedAt}
              className="text-xs font-medium text-[var(--text-muted)]"
            >
              {formatDate(article.publishedAt, lang)}
            </time>
            <button
              type="button"
              onClick={() => toggleSave(article.slug)}
              aria-label={saved ? dict.article.saved : dict.article.save}
              className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                saved
                  ? "bg-[var(--accent)]/12 text-[var(--accent)]"
                  : "text-[var(--text-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)]"
              }`}
            >
              <BookmarkIcon className="h-4 w-4" filled={saved} />
            </button>
          </div>

          <Link href={`/${lang}/articles/${article.slug}`}>
            <h3 className="text-lg font-semibold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)] sm:text-xl">
              {article.title[lang]}
            </h3>
          </Link>

          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            {article.excerpt[lang]}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
            <div className="flex items-center gap-2">
              <Avatar
                avatarUrl={author.avatarUrl}
                initials={author.initials}
                accent={author.accent}
                alt={author.name[lang]}
                className="h-6 w-6 text-[10px]"
              />
              <span className="font-semibold text-[var(--text-primary)]">
                {author.name[lang]}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent)]">
              <ClockIcon className="h-3.5 w-3.5" />
              {article.readingTime} {dict.home.minRead}
            </span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="themed-card group flex h-full flex-col overflow-hidden bg-[var(--surface)] transition-all duration-300 hover:-translate-y-1">
      <div className="relative aspect-[16/10.5] w-full overflow-hidden bg-[var(--surface-elevated)]">
        <Link href={`/${lang}/articles/${article.slug}`} className="block h-full w-full">
          <img
            src={article.coverImage}
            alt={article.coverAlt[lang]}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </Link>
        {/* Gablewick-style frosted floating match/category badge */}
        <span className="absolute top-3 start-3 rounded-full bg-white/92 px-3 py-1 text-[11px] font-semibold text-[#111315] shadow-sm backdrop-blur-md">
          {getCategoryLabel(article.category, lang)}
        </span>
        <button
          type="button"
          onClick={() => toggleSave(article.slug)}
          aria-label={saved ? dict.article.saved : dict.article.save}
          title={saved ? dict.article.saved : dict.article.save}
          className={`absolute top-3 end-3 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-all ${
            saved
              ? "bg-[var(--accent)] text-white shadow-sm"
              : "bg-white/85 text-[#111315] hover:bg-white"
          }`}
        >
          <BookmarkIcon className="h-3.5 w-3.5" filled={saved} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <time
          dateTime={article.publishedAt}
          className="text-[11px] font-medium text-[var(--text-muted)]"
        >
          {formatDate(article.publishedAt, lang)}
        </time>

        <Link href={`/${lang}/articles/${article.slug}`} className="mt-2 block">
          <h3 className="text-[17px] font-semibold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
            {article.title[lang]}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
          {article.excerpt[lang]}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-4 text-xs">
          <div className="flex items-center gap-2">
            <Avatar
              avatarUrl={author.avatarUrl}
              initials={author.initials}
              accent={author.accent}
              alt={author.name[lang]}
              className="h-6 w-6 text-[10px]"
            />
            <span className="font-semibold text-[var(--text-primary)]">
              {author.name[lang]}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent)]">
            <ClockIcon className="h-3.5 w-3.5" />
            {article.readingTime} {dict.home.minRead}
          </span>
        </div>
      </div>
    </article>
  );
}
