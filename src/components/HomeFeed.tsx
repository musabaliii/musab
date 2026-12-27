"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { getAuthor } from "@/data/articles";
import type { StoredArticle } from "@/lib/types";
import {
  categories,
  formatDate,
  getCategoryLabel,
  getDictionary,
  type CategoryId,
  type Lang,
} from "@/lib/i18n";
import { ArticleCard } from "@/components/ArticleCard";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ClockIcon,
  PenIcon,
  SearchIcon,
} from "@/components/Icons";

function SparkleIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2c.3 4.8 3.2 7.7 8 8-4.8.3-7.7 3.2-8 8-.3-4.8-3.2-7.7-8-8 4.8-.3 7.7-3.2 8-8Z" />
      <path d="M19 15c.15 2.1 1.4 3.35 3.5 3.5-2.1.15-3.35 1.4-3.5 3.5-.15-2.1-1.4-3.35-3.5-3.5 2.1-.15 3.35-1.4 3.5-3.5Z" opacity="0.7" />
    </svg>
  );
}

function ChevronEnd({ className = "h-4 w-4", isAr }: { className?: string; isAr: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`${className} ${isAr ? "rotate-180" : ""}`}
      aria-hidden="true"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export function HomeFeed({
  lang,
  articles,
}: {
  lang: Lang;
  articles: StoredArticle[];
}) {
  const dict = getDictionary(lang);
  const isAr = lang === "ar";
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>("all");
  const [prompt, setPrompt] = useState("");
  const [promptResults, setPromptResults] = useState<StoredArticle[] | null>(null);
  const [pulseIndex, setPulseIndex] = useState(0);

  const featured = articles.find((a) => a.featured) ?? articles[0];
  const secondaryPick =
    articles.find((a) => a.slug !== featured?.slug) ?? featured;
  const thirdPick =
    articles.find(
      (a) => a.slug !== featured?.slug && a.slug !== secondaryPick?.slug
    ) ?? secondaryPick;

  const uniqueAuthors = useMemo(() => {
    const map = new Map<string, ReturnType<typeof getAuthor>>();
    articles.forEach((a) => {
      const auth = a.authorSnapshot ?? getAuthor(a.authorId);
      map.set(auth.id, auth);
    });
    return Array.from(map.values());
  }, [articles]);

  const totalViews = useMemo(
    () => articles.reduce((sum, a) => sum + (a.views || 0), 0),
    [articles]
  );

  const avgReadingTime = useMemo(() => {
    if (articles.length === 0) return 0;
    return Math.round(
      articles.reduce((sum, a) => sum + a.readingTime, 0) / articles.length
    );
  }, [articles]);

  const filteredArticles =
    selectedCategory === "all"
      ? articles
      : articles.filter((a) => a.category === selectedCategory);

  const maxViews = useMemo(
    () => Math.max(...articles.map((a) => a.views || 1), 1),
    [articles]
  );
  const activePulseArticle = articles[pulseIndex] ?? featured;

  const DirectionArrow = isAr ? ArrowLeftIcon : ArrowRightIcon;

  const handlePromptSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = prompt.trim().toLowerCase();
    if (!q) {
      setPromptResults(null);
      return;
    }
    const matches = articles.filter((article) => {
      const author = article.authorSnapshot ?? getAuthor(article.authorId);
      const hay = [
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
      return hay.includes(q);
    });
    setPromptResults(matches);
  };

  return (
    <div className="px-3 pb-10 sm:px-6">
      {/* ==================== 1. Gablewick-Style Floating Hero Shell ==================== */}
      <section className="md-shell md-rise relative mx-auto max-w-[1280px] overflow-hidden rounded-[28px] px-5 pt-7 pb-7 sm:rounded-[34px] sm:px-10 sm:pt-9 sm:pb-9">
        {/* Full-bleed cover artwork with soft directional fade */}
        {featured && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <img
              src={featured.coverImage}
              alt={featured.coverAlt[lang]}
              className="h-full w-full object-cover object-center opacity-90"
            />
            <div
              className={`absolute inset-0 ${
                isAr ? "md-hero-fade-rtl" : "md-hero-fade-ltr"
              }`}
            />
            <div className="md-hero-fade-bottom absolute inset-0" />
          </div>
        )}

        <div className="relative z-10 grid gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Start/Main Column: Giant headline, floating pins, KPIs, and AI-style quick prompt */}
          <div className="flex min-h-[500px] flex-col justify-between lg:col-span-8">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-[var(--surface-glass)] px-3.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)] ring-1 ring-[var(--border)] backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                <span>{dict.home.editionLabel}</span>
              </div>

              <h1 className="mt-4 text-[40px] font-semibold leading-[1.08] tracking-[-0.02em] text-[var(--text-primary)] sm:text-[54px] lg:text-[60px]">
                {dict.home.heroHeadline}
              </h1>

              <p className="mt-3.5 flex flex-wrap items-center gap-2.5 text-sm text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--text-primary)]">
                  {(totalViews / 1000).toFixed(1)}K {dict.home.views}
                </span>
                <span className="text-[var(--text-muted)]">·</span>
                <span className="font-semibold text-[var(--accent)]">
                  ↗ {isAr ? "+12% هذا الشهر" : "+12% this month"}
                </span>
              </p>
            </div>

            {/* Interactive Floating Editorial Callout Pins over the artwork */}
            {featured && (
              <div className="relative my-8 h-48 w-full sm:h-56">
                <Link
                  href={`/${lang}/articles/${featured.slug}`}
                  className="md-pin-light md-float-delayed absolute top-1 end-4 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition hover:scale-105 sm:end-16"
                >
                  <ClockIcon className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>
                    {featured.readingTime} {dict.home.minRead}
                  </span>
                </Link>

                <Link
                  href={`/${lang}/articles/${featured.slug}`}
                  className="md-pin md-float absolute top-14 start-4 flex max-w-sm items-center gap-3.5 rounded-2xl px-4 py-3 text-start transition hover:scale-[1.02] sm:start-[18%]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium opacity-75">
                      {getCategoryLabel(featured.category, lang)} · {dict.home.featuredBadge}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-sm font-semibold sm:text-base">
                      {featured.title[lang]}
                    </p>
                  </div>
                  <div className="flex shrink-0 -space-x-2 rtl:space-x-reverse">
                    {uniqueAuthors.slice(0, 3).map((auth) => (
                      <span
                        key={auth.id}
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-semibold ring-2 ring-[#111315] dark:ring-white ${auth.accent}`}
                      >
                        {auth.initials}
                      </span>
                    ))}
                  </div>
                </Link>

                <Link
                  href={`/${lang}/articles?category=${featured.category}`}
                  className="md-pin-light md-float-delayed absolute bottom-2 end-6 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition hover:scale-105 sm:end-20"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                  <span>
                    +{featured.views.toLocaleString("en-US")} {dict.home.views}
                  </span>
                </Link>
              </div>
            )}

            {/* Bottom Row: Clean KPIs + Floating Search Prompt Pill */}
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-7 sm:gap-9">
                <div>
                  <p className="text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
                    {articles.length}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {isAr ? "مقالات منشورة" : "Published"}
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
                    {uniqueAuthors.length}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {isAr ? "كتّاب المنصة" : "Writers"}
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
                    {avgReadingTime}{" "}
                    <span className="text-base font-medium">
                      {isAr ? "د" : "min"}
                    </span>
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {isAr ? "متوسط القراءة" : "Avg. read"}
                  </p>
                </div>
              </div>

              <div className="relative w-full sm:max-w-xs">
                {promptResults !== null && (
                  <div className="md-glass absolute bottom-14 inset-x-0 z-30 max-h-64 overflow-y-auto rounded-2xl p-3">
                    <div className="mb-2 flex items-center justify-between text-[11px]">
                      <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent)]">
                        <SparkleIcon className="h-3 w-3" />
                        {isAr ? "نتائج البحث الفوري" : "Instant matches"} ({promptResults.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => setPromptResults(null)}
                        className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      >
                        ×
                      </button>
                    </div>
                    {promptResults.length === 0 ? (
                      <p className="py-3 text-center text-xs text-[var(--text-muted)]">
                        {dict.searchModal.noResults}
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {promptResults.slice(0, 4).map((m) => (
                          <Link
                            key={m.slug}
                            href={`/${lang}/articles/${m.slug}`}
                            className="flex items-center gap-2.5 rounded-xl p-1.5 transition hover:bg-[var(--surface-elevated)]"
                          >
                            <img
                              src={m.coverImage}
                              alt={m.coverAlt[lang]}
                              className="h-9 w-12 shrink-0 rounded-lg object-cover"
                            />
                            <p className="line-clamp-1 text-xs font-semibold text-[var(--text-primary)]">
                              {m.title[lang]}
                            </p>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <form
                  onSubmit={handlePromptSearch}
                  className="md-glass flex items-center gap-2 rounded-full py-1.5 ps-4 pe-1.5"
                >
                  <SearchIcon className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                  <input
                    type="text"
                    value={prompt}
                    onChange={(e) => {
                      setPrompt(e.target.value);
                      if (!e.target.value.trim()) setPromptResults(null);
                    }}
                    placeholder={
                      isAr
                        ? "اسأل عن أي مقال أو كاتب..."
                        : "Ask about any essay, topic or writer"
                    }
                    className="w-full bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label={dict.nav.search}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--text-primary)] text-[var(--bg)] transition hover:bg-[var(--accent)] hover:text-white"
                  >
                    <DirectionArrow className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* End Floating Glass Card (mirrors Gablewick's "AI suggests" card) */}
          {secondaryPick && (
            <aside className="lg:col-span-4">
              <div className="md-glass flex h-full flex-col justify-between rounded-[26px] p-5 sm:p-6">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                    <SparkleIcon className="h-3.5 w-3.5" />
                    <span>{dict.home.editorPicks}</span>
                  </p>
                  <Link href={`/${lang}/articles/${secondaryPick.slug}`}>
                    <h2 className="mt-2 text-xl font-semibold leading-snug text-[var(--text-primary)] transition hover:text-[var(--accent)] sm:text-2xl">
                      {secondaryPick.title[lang]}
                    </h2>
                  </Link>

                  <Link
                    href={`/${lang}/articles/${secondaryPick.slug}`}
                    className="mt-4 block overflow-hidden rounded-2xl bg-[var(--surface-elevated)]"
                  >
                    <img
                      src={secondaryPick.coverImage}
                      alt={secondaryPick.coverAlt[lang]}
                      className="aspect-[16/10] w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </Link>

                  <p className="mt-3.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {secondaryPick.excerpt[lang]}
                  </p>

                  <Link
                    href={`/${lang}/articles/${secondaryPick.slug}`}
                    className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--text-primary)] text-xs font-semibold text-[var(--bg)] transition hover:bg-[var(--accent)] hover:text-white"
                  >
                    <span>{dict.home.readArticle}</span>
                    <DirectionArrow className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {/* Quick Action Rows (like Call Henry Cho / Confirm Sunday) */}
                <div className="mt-5 space-y-2 border-t border-[var(--border)] pt-4">
                  {thirdPick && (
                    <Link
                      href={`/${lang}/articles/${thirdPick.slug}`}
                      className="flex items-center justify-between gap-3 rounded-2xl p-2 transition hover:bg-[var(--surface-elevated)]/70"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${
                            (thirdPick.authorSnapshot ?? getAuthor(thirdPick.authorId)).accent
                          }`}
                        >
                          {(thirdPick.authorSnapshot ?? getAuthor(thirdPick.authorId)).initials}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                            {thirdPick.title[lang]}
                          </p>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {(thirdPick.authorSnapshot ?? getAuthor(thirdPick.authorId)).name[lang]} · {thirdPick.readingTime} {dict.home.minRead}
                          </p>
                        </div>
                      </div>
                      <ChevronEnd className="h-4 w-4 shrink-0 text-[var(--text-muted)]" isAr={isAr} />
                    </Link>
                  )}

                  <Link
                    href={`/${lang}/write`}
                    className="flex items-center justify-between gap-3 rounded-2xl p-2 transition hover:bg-[var(--surface-elevated)]/70"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/12 text-[var(--accent)]">
                        <PenIcon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-[var(--text-primary)]">
                          {isAr ? "شارك بكتابة مقالة جديدة" : "Contribute a new essay"}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)]">
                          {isAr ? "سجّل وانشر من لوحتك الخاصة" : "Publish from your writer space"}
                        </p>
                      </div>
                    </div>
                    <ChevronEnd className="h-4 w-4 shrink-0 text-[var(--text-muted)]" isAr={isAr} />
                  </Link>
                </div>
              </div>
            </aside>
          )}
        </div>
      </section>

      {/* ==================== 2. Filterable Essays Grid ==================== */}
      <section className="mx-auto mt-12 max-w-[1280px] px-1 sm:px-3">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
              {dict.home.latestHeading}
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              {dict.home.latestSubheading}
            </p>
          </div>

          <div
            className="md-glass inline-flex flex-wrap gap-1 rounded-full p-1.5"
            role="tablist"
            aria-label={dict.home.exploreTopics}
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              const count =
                cat.id === "all"
                  ? articles.length
                  : articles.filter((a) => a.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? "bg-[var(--text-primary)] text-[var(--bg)] shadow-sm"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span>{cat[lang]}</span>
                  <span className="opacity-65">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {filteredArticles.length === 0 ? (
          <p className="py-16 text-center text-sm text-[var(--text-muted)]">
            {dict.home.noArticles}
          </p>
        ) : (
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredArticles.map((article) => (
              <ArticleCard key={article.slug} article={article} lang={lang} />
            ))}
          </div>
        )}

        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link
            href={`/${lang}/articles`}
            className="md-glass inline-flex h-11 items-center gap-2 rounded-full px-6 text-xs font-semibold text-[var(--text-primary)] transition hover:scale-[1.02]"
          >
            <span>{dict.home.allArticlesCta}</span>
            <DirectionArrow className="h-3.5 w-3.5" />
          </Link>
          <Link
            href={`/${lang}/write`}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--text-primary)] px-6 text-xs font-semibold text-[var(--bg)] shadow-md shadow-black/15 transition hover:bg-[var(--accent)] hover:text-white"
          >
            <PenIcon className="h-3.5 w-3.5" />
            <span>{isAr ? "اكتب مقالة جديدة" : "Write New Essay"}</span>
          </Link>
        </div>
      </section>

      {/* ==================== 3. Interactive Reading Pulse (Gablewick Valuation-Bar Concept) ==================== */}
      {activePulseArticle && (
        <section className="mx-auto mt-14 max-w-[1280px] px-1 sm:px-3">
          <div className="md-shell grid gap-6 rounded-[28px] p-6 sm:rounded-[34px] sm:p-9 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                <SparkleIcon className="h-3.5 w-3.5" />
                <span>{isAr ? "مؤشر تفاعل القراءة" : "Reading Pulse"}</span>
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
                {isAr
                  ? "استكشف المقالات الأكثر قراءة تفاعليًا"
                  : "Explore top-read essays interactively"}
              </h2>
              <p className="mt-2 text-xs text-[var(--text-secondary)] sm:text-sm">
                {isAr
                  ? "اضغط على أي عمود لمعاينة تفاصيل المقال وإحصاءات قراءته مباشرة."
                  : "Click any bar to preview the essay and its live readership stats."}
              </p>

              <div className="mt-8 flex h-32 items-end gap-2.5 sm:gap-4">
                {articles.map((item, idx) => {
                  const pct = Math.max(22, Math.round(((item.views || 1) / maxViews) * 100));
                  const selected = idx === pulseIndex;
                  return (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => setPulseIndex(idx)}
                      className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
                      title={item.title[lang]}
                    >
                      <span
                        className={`text-[10px] font-semibold transition ${
                          selected
                            ? "text-[var(--text-primary)]"
                            : "text-transparent group-hover:text-[var(--text-muted)]"
                        }`}
                      >
                        {(item.views / 1000).toFixed(1)}K
                      </span>
                      <span
                        className={`w-full rounded-t-xl transition-all duration-300 ${
                          selected
                            ? "bg-[var(--text-primary)]"
                            : "bg-[var(--accent)]/40 group-hover:bg-[var(--accent)]/75"
                        }`}
                        style={{ height: `${pct}%` }}
                      />
                      <span className="line-clamp-1 max-w-full text-[10px] text-[var(--text-muted)]">
                        {getCategoryLabel(item.category, lang)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="themed-card bg-[var(--surface)] p-5 sm:p-6">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--accent)]">
                    {getCategoryLabel(activePulseArticle.category, lang)}
                  </span>
                  <span className="text-[var(--text-muted)]">
                    {formatDate(activePulseArticle.publishedAt, lang)}
                  </span>
                </div>
                <p className="mt-3 text-4xl font-semibold text-[var(--text-primary)]">
                  {activePulseArticle.views.toLocaleString("en-US")}{" "}
                  <span className="text-sm font-medium text-[var(--text-muted)]">
                    {dict.home.views}
                  </span>
                </p>
                <h3 className="mt-3 text-lg font-semibold leading-snug text-[var(--text-primary)]">
                  {activePulseArticle.title[lang]}
                </h3>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {activePulseArticle.excerpt[lang]}
                </p>
                <Link
                  href={`/${lang}/articles/${activePulseArticle.slug}`}
                  className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--text-primary)] text-xs font-semibold text-[var(--bg)] transition hover:bg-[var(--accent)] hover:text-white"
                >
                  <span>{dict.home.readArticle}</span>
                  <DirectionArrow className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
