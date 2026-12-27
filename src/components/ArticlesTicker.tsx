"use client";

import Link from "next/link";
import { getCategoryLabel, type Lang } from "@/lib/i18n";
import { getTickerDuration, type StoredArticle } from "@/lib/types";
import { useSiteSettings } from "@/components/SiteSettingsProvider";

export function ArticlesTicker({
  lang,
  articles,
}: {
  lang: Lang;
  articles: StoredArticle[];
}) {
  const { settings } = useSiteSettings();

  if (!settings.showTicker || articles.length === 0) {
    return null;
  }

  const duration = getTickerDuration(settings.tickerSpeed);
  const trackClass = lang === "ar" ? "ticker-track-rtl" : "ticker-track-ltr";
  const items = [...articles, ...articles];

  return (
    <div
      className="px-3 pb-2 sm:px-6"
      aria-label={settings.tickerLabel[lang]}
    >
      <div className="md-glass mx-auto flex h-10 max-w-[1280px] items-center gap-3 overflow-hidden rounded-full px-2">
        <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[var(--text-primary)] px-3.5 py-1 text-[11px] font-semibold text-[var(--bg)]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent)]" />
          <span>{settings.tickerLabel[lang]}</span>
        </span>

        <div className="ticker-viewport relative min-w-0 flex-1 overflow-hidden">
          <div
            className={trackClass}
            style={{ ["--ticker-duration" as string]: duration }}
          >
            {items.map((article, idx) => (
              <Link
                key={`${article.slug}-${idx}`}
                href={`/${lang}/articles/${article.slug}`}
                className="group inline-flex shrink-0 items-center gap-2 px-5 text-xs transition-colors"
              >
                <span className="font-semibold text-[var(--accent)]">
                  {getCategoryLabel(article.category, lang)}
                </span>
                <span className="whitespace-nowrap font-medium text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
                  {article.title[lang]}
                </span>
                <span
                  aria-hidden="true"
                  className="ms-3 inline-block h-1 w-1 rounded-full bg-[var(--text-muted)]/40"
                />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
