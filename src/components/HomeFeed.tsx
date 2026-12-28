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
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { ArticleCard } from "@/components/ArticleCard";
import { Avatar } from "@/components/Avatar";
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
  const { settings } = useSiteSettings();
  const layoutMode = settings.layoutMode ?? "glass-showcase";

  const [selectedCategory, setSelectedCategory] = useState<CategoryId>("all");
  const [prompt, setPrompt] = useState("");
  const [promptResults, setPromptResults] = useState<StoredArticle[] | null>(null);
  const [pulseIndex, setPulseIndex] = useState(0);
  const [residiaHeroIdx, setResidiaHeroIdx] = useState(0);
  const [residiaPillarIdx, setResidiaPillarIdx] = useState(0);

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

  // ==================== LAYOUT 6: CARTIVELLE GALLERY STOREFRONT ====================
  if (layoutMode === "cartivelle-gallery") {
    const deptThumbs: Record<string, string> = {
      all: "/images/hero-architecture.png",
      technology: "/images/quiet-software.jpg",
      design: "/images/arabic-typography.jpg",
      culture: "/images/modern-libraries.jpg",
      essays: "/images/deep-work-rituals.jpg",
    };
    const studioCards = filteredArticles.slice(0, 4);
    const journalCards = articles.slice(0, 3);

    return (
      <div className="bg-white text-[#222321] dark:bg-[#222321] dark:text-white">
        {/* 1. Full-Bleed 50/50 Split-Photo Hero Banner */}
        <section className="relative grid min-h-[76vh] grid-cols-1 overflow-hidden md:grid-cols-2">
          <div className="relative min-h-[38vh] md:min-h-full">
            <img
              src={featured?.coverImage || "/images/hero-architecture.png"}
              alt={featured?.title[lang] || settings.siteName[lang]}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="relative hidden min-h-full md:block">
            <img
              src={secondaryPick?.coverImage || "/images/digital-minimalism.jpg"}
              alt={secondaryPick?.title[lang] || settings.siteName[lang]}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute inset-0 bg-[#222321]/45" />

          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center text-white">
            <span className="text-[11px] font-semibold tracking-[0.28em] uppercase text-white/85">
              {isAr ? "صُمّم للقراءة العميقة" : "CRAFTED FOR DEEP READING"}
            </span>
            <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-[1.05] tracking-[-0.04em] sm:text-6xl lg:text-[70px]">
              {featured ? featured.title[lang] : settings.siteName[lang]}
            </h1>
            <p className="mt-4 max-w-xl text-sm text-white/85">
              {featured ? featured.excerpt[lang] : settings.siteTagline[lang]}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href={featured ? `/${lang}/articles/${featured.slug}` : `/${lang}/articles`}
                className="rounded-full border border-white/80 bg-white/10 px-7 py-3 text-xs font-semibold tracking-wider text-white uppercase backdrop-blur-sm transition-all hover:bg-white hover:text-[#222321]"
              >
                {isAr ? "استكشف المقال" : "Explore Collection"}
              </Link>
              <Link
                href={`/${lang}/articles`}
                className="rounded-full border border-white/35 px-7 py-3 text-xs font-semibold tracking-wider text-white uppercase transition-all hover:border-white"
              >
                {isAr ? "تصفح المعرض" : "Browse Journal"}
              </Link>
            </div>
          </div>
        </section>

        {/* 2. Browse by Department (Circular #F6F6F6 Thumbnails) */}
        <section className="mx-auto max-w-[1380px] px-4 py-14 sm:px-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold tracking-[0.22em] text-[#83888B] uppercase">
                {isAr ? "تصفح حسب القسم" : "BROWSE BY DEPARTMENT"}
              </span>
              <h2 className="mt-1 text-2xl font-bold tracking-[-0.03em] sm:text-3xl">
                {isAr ? "أقسام مدار التحريرية" : "Curated Departments"}
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-5">
            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className="group flex flex-col items-center text-center"
                >
                  <div
                    className={`flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-[#F6F6F6] p-2 transition-all dark:bg-[#292B2C] sm:h-32 sm:w-32 ${
                      active ? "ring-2 ring-[#173FD6] ring-offset-2" : "group-hover:scale-105"
                    }`}
                  >
                    <img
                      src={deptThumbs[cat.id] || "/images/quiet-software.jpg"}
                      alt={isAr ? cat.ar : cat.en}
                      className="h-full w-full rounded-full object-cover"
                    />
                  </div>
                  <span
                    className={`mt-3 text-xs font-semibold tracking-wide ${
                      active ? "text-[#173FD6] dark:text-white" : "text-[#222321] dark:text-white/80"
                    }`}
                  >
                    {isAr ? cat.ar : cat.en}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Tabbed 4-Column Studio Grid */}
        <section className="mx-auto max-w-[1380px] border-t border-black/8 px-4 py-14 dark:border-white/10 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-semibold tracking-[0.22em] text-[#83888B] uppercase">
                {isAr ? "مجموعة مختارة" : "CURATED COLLECTION"}
              </span>
              <h2 className="mt-1 text-3xl font-bold tracking-[-0.04em] sm:text-4xl">
                {isAr ? "إصدارات القراءة الحديثة" : "Modern Living Edit"}
              </h2>
            </div>
            <div className="flex flex-wrap gap-5 border-b border-black/10 dark:border-white/10">
              {categories.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`pb-2.5 text-xs font-semibold transition-colors ${
                      active
                        ? "border-b-2 border-[#222321] text-[#222321] dark:border-white dark:text-white"
                        : "text-[#83888B] hover:text-[#222321] dark:hover:text-white"
                    }`}
                  >
                    {isAr ? cat.ar : cat.en}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {studioCards.map((article) => {
              const author = article.authorSnapshot ?? getAuthor(article.authorId);
              return (
                <div key={article.slug} className="group flex flex-col">
                  {/* Soft #F6F6F6 Studio Image Box */}
                  <Link
                    href={`/${lang}/articles/${article.slug}`}
                    className="relative aspect-[4/4.3] overflow-hidden rounded-xl bg-[#F6F6F6] p-3 dark:bg-[#292B2C]"
                  >
                    <img
                      src={article.coverImage}
                      alt={article.title[lang]}
                      className="h-full w-full rounded-lg object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-4 start-4 flex gap-1.5">
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#222321] uppercase shadow-sm">
                        {article.featured ? (isAr ? "جديد" : "NEW") : getCategoryLabel(article.category, lang)}
                      </span>
                    </div>
                    <div className="absolute bottom-4 start-4 flex items-center gap-1.5 rounded-full bg-white/90 px-2 py-1">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#222321]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#A4864D]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#173FD6]" />
                    </div>
                  </Link>

                  <div className="mt-3.5 flex flex-1 flex-col justify-between">
                    <div>
                      <p className="text-[10px] font-semibold tracking-[0.18em] text-[#83888B] uppercase">
                        {author.name[lang]} · {article.readingTime} {isAr ? "د" : "min"}
                      </p>
                      <Link href={`/${lang}/articles/${article.slug}`}>
                        <h3 className="mt-1 line-clamp-2 text-base font-bold leading-snug tracking-tight group-hover:text-[#173FD6] dark:group-hover:text-white/80">
                          {article.title[lang]}
                        </h3>
                      </Link>
                      <p className="mt-1 text-xs font-medium text-[#83888B]">
                        {(article.views || 0).toLocaleString()} {isAr ? "قراءة" : "Reads"}
                      </p>
                    </div>
                    <Link
                      href={`/${lang}/articles/${article.slug}`}
                      className="mt-4 inline-flex w-full items-center justify-center rounded-full border border-[#222321]/25 py-2.5 text-xs font-semibold text-[#222321] transition-colors hover:border-[#222321] hover:bg-[#222321] hover:text-white dark:border-white/25 dark:text-white dark:hover:bg-white dark:hover:text-[#222321]"
                    >
                      {isAr ? "+ اقرأ المقال" : "+ Read Essay"}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. Dark Editorial Feature Split (#222321 - Timeless / Crafted) */}
        <section className="bg-[#222321] py-20 text-white">
          <div className="mx-auto max-w-[1380px] px-4 text-center sm:px-8">
            <span className="text-[11px] font-semibold tracking-[0.28em] text-[#83888B] uppercase">
              {isAr ? "مجموعة خالدة" : "TIMELESS COLLECTION"}
            </span>
            <div className="relative mx-auto mt-4 max-w-4xl">
              <h2 className="text-5xl font-bold tracking-[-0.04em] text-white/90 sm:text-7xl lg:text-8xl">
                {isAr ? "حِرفة وإتقان" : "Crafted"}
              </h2>
              <div className="mx-auto -mt-4 max-w-md overflow-hidden rounded-2xl border border-white/15 shadow-2xl sm:-mt-8">
                <img
                  src="/images/ai-human-craft.jpg"
                  alt="Crafted Editorial"
                  className="h-64 w-full object-cover sm:h-72"
                />
              </div>
            </div>
            <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-white/75">
              {settings.siteTagline[lang]}
            </p>
            <div className="mt-6">
              <Link
                href={`/${lang}/about`}
                className="inline-flex rounded-full border border-white/40 px-7 py-2.5 text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:bg-white hover:text-[#222321]"
              >
                {isAr ? "عن مدار" : "About Us"}
              </Link>
            </div>
          </div>
        </section>

        {/* 5. 3-Column Journal Grid with #173FD6 Cobalt Square Dot */}
        <section className="mx-auto max-w-[1380px] px-4 py-16 sm:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <span className="text-[11px] font-semibold tracking-[0.22em] text-[#83888B] uppercase">
                {isAr ? "المجلة التحريرية" : "THE JOURNAL"}
              </span>
              <h2 className="mt-1 text-3xl font-bold tracking-[-0.04em]">
                {isAr ? "مقالات ودراسات" : "Latest from the Journal"}
              </h2>
            </div>
            <Link
              href={`/${lang}/articles`}
              className="rounded-full border border-black/15 px-5 py-2 text-xs font-semibold hover:bg-[#222321] hover:text-white dark:border-white/20"
            >
              {isAr ? "عرض الكل" : "View All"}
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {journalCards.map((item) => {
              const author = item.authorSnapshot ?? getAuthor(item.authorId);
              return (
                <Link
                  key={item.slug}
                  href={`/${lang}/articles/${item.slug}`}
                  className="group block"
                >
                  <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#F6F6F6] dark:bg-[#292B2C]">
                    <img
                      src={item.coverImage}
                      alt={item.title[lang]}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="mt-4 line-clamp-2 text-lg font-bold leading-snug tracking-tight group-hover:text-[#173FD6] dark:group-hover:text-white/80">
                    {item.title[lang]}
                  </h3>
                  <div className="mt-2.5 flex items-center gap-2 text-xs text-[#83888B]">
                    <span>{formatDate(item.publishedAt, lang)}</span>
                    <span className="inline-block h-1.5 w-1.5 bg-[#173FD6]" />
                    <span>{author.name[lang]}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 6. Reader Reviews (#F6F6F6) + Oversized Dark Wordmark Footer Strip */}
        <section className="mx-auto max-w-[1380px] px-4 pb-16 sm:px-8">
          <div className="grid gap-5 md:grid-cols-3">
            {uniqueAuthors.slice(0, 3).map((auth) => (
              <div
                key={auth.id}
                className="rounded-2xl bg-[#F6F6F6] p-6 text-[#222321] dark:bg-[#292B2C] dark:text-white"
              >
                <div className="text-xs font-bold text-[#173FD6]">★★★★★</div>
                <p className="mt-3 text-sm leading-relaxed text-[#222321]/80 dark:text-white/80">
                  {auth.bio[lang]}
                </p>
                <div className="mt-4 flex items-center gap-2.5">
                  <Avatar
                    avatarUrl={auth.avatarUrl}
                    initials={auth.initials}
                    accent={auth.accent}
                    alt={auth.name[lang]}
                    className="h-8 w-8 text-[10px]"
                  />
                  <span className="text-xs font-bold">{auth.name[lang]}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Oversized Cropped Wordmark Dark Banner */}
          <div className="mt-14 overflow-hidden rounded-3xl bg-[#222321] px-6 pt-10 text-center text-white sm:px-12">
            <p className="text-xs font-semibold tracking-[0.25em] text-[#83888B] uppercase">
              {settings.designerCredit[lang]}
            </p>
            <h3 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              {isAr ? "شارك مقالًا أو تواصل معنا" : "Write an Essay or Get in Touch"}
            </h3>
            <div className="mt-5 flex justify-center gap-3">
              <Link
                href={`/${lang}/write`}
                className="rounded-full bg-white px-6 py-2.5 text-xs font-bold text-[#222321] hover:bg-[#173FD6] hover:text-white"
              >
                {isAr ? "اكتب مقالًا" : "Write Now"}
              </Link>
              <Link
                href={`/${lang}/contact`}
                className="rounded-full border border-white/30 px-6 py-2.5 text-xs font-semibold text-white hover:border-white"
              >
                {isAr ? "اتصل بنا" : "Contact"}
              </Link>
            </div>
            <div className="mt-8 select-none text-[18vw] font-black leading-[0.8] tracking-[-0.06em] text-white/10 uppercase sm:text-[130px]">
              {settings.siteName[lang]}
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ==================== LAYOUT 5: RESIDIA ARCHITECTURAL EDITORIAL ====================
  if (layoutMode === "residia-architectural") {
    const heroSlides = articles.slice(0, 3);
    const activeHero = heroSlides[residiaHeroIdx] ?? featured;
    const gridArticles = filteredArticles.slice(0, 4);
    const listFeatured = filteredArticles[0] ?? featured;
    const listRows = filteredArticles.slice(1, 4);

    const pillars = [
      {
        id: "design",
        title: isAr ? "العمارة والتصميم المعاصر" : "Architecture & Modern Design",
        summary: isAr
          ? "دراسات بصرية في هندسة الواجهات، الحروف العربية، والجماليات المعمارية الهادئة."
          : "Visual essays on interface architecture, typography, and calm spatial design.",
        image: "/images/arabic-typography.jpg",
      },
      {
        id: "technology",
        title: isAr ? "التقنية والبرمجيات الهادئة" : "Technology & Calm Software",
        summary: isAr
          ? "مقالات معمقة حول هندسة الأنظمة الحديثة، الذكاء الاصطناعي، وبناء أدوات تحترم التركيز."
          : "Deep dives into modern systems engineering, AI craft, and human-centered tools.",
        image: "/images/quiet-software.jpg",
      },
      {
        id: "culture",
        title: isAr ? "الثقافة والمكتبات الرقمية" : "Culture & Digital Libraries",
        summary: isAr
          ? "تأملات في القراءة العميقة، أرشفة المعرفة، وصناعة المحتوى العربي الرصين."
          : "Reflections on deep reading, knowledge archiving, and thoughtful publishing.",
        image: "/images/modern-libraries.jpg",
      },
      {
        id: "essays",
        title: isAr ? "الفكر والكتابة التحريرية" : "Essays & Editorial Craft",
        summary: isAr
          ? "مساحة مفتوحة للأفكار المستقلة والكتابات التي تبحث في تقاطع الإنسان والتقنية."
          : "An open space for independent thought at the intersection of craft and tech.",
        image: "/images/deep-work-rituals.jpg",
      },
    ];
    const activePillar = pillars[residiaPillarIdx] ?? pillars[0];

    return (
      <div className="bg-[#FAF8F5] text-[#171615] dark:bg-[#171615] dark:text-[#FAF8F5]">
        {/* 1. Full-Bleed Architectural Hero with 3-Tab Switcher */}
        <section className="mx-auto max-w-[1380px] px-3 pt-4 sm:px-6">
          <div className="relative flex min-h-[78vh] flex-col justify-between overflow-hidden rounded-[28px] bg-[#171615] p-6 text-[#FAF8F5] shadow-2xl sm:p-10 lg:p-14">
            <img
              src={activeHero?.coverImage || "/images/hero-architecture.png"}
              alt={activeHero?.title[lang] || settings.siteName[lang]}
              className="absolute inset-0 h-full w-full object-cover transition-all duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#171615]/95 via-[#171615]/45 to-[#171615]/60" />

            <div className="relative z-10 flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-medium tracking-wider uppercase backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D29B5A]" />
                {settings.siteName[lang]} · {dict.home.editionLabel}
              </span>
              <span className="hidden text-xs text-white/75 sm:inline">
                {settings.designerCredit[lang]}
              </span>
            </div>

            <div className="relative z-10 my-auto max-w-4xl py-10">
              {activeHero && (
                <>
                  <h1 className="text-3xl font-bold leading-[1.15] tracking-tight text-white sm:text-5xl lg:text-6xl">
                    {activeHero.title[lang]}
                  </h1>
                  <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-center">
                    <Link
                      href={`/${lang}/articles/${activeHero.slug}`}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#171615] px-6 py-3.5 text-sm font-semibold text-[#FAF8F5] ring-1 ring-white/20 transition-all hover:bg-[#D29B5A] hover:text-[#171615]"
                    >
                      <span>{isAr ? "اقرأ المقال الآن" : "Read Featured Essay"}</span>
                      <DirectionArrow className="h-4 w-4" />
                    </Link>
                    <p className="max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
                      {activeHero.excerpt[lang]}
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Bottom 3-Tab Project/Article Switcher */}
            <div className="relative z-10 grid gap-4 border-t border-white/15 pt-5 sm:grid-cols-3">
              {heroSlides.map((slide, idx) => {
                const active = idx === residiaHeroIdx;
                return (
                  <button
                    key={slide.slug}
                    type="button"
                    onClick={() => setResidiaHeroIdx(idx)}
                    className={`group text-start transition-opacity ${
                      active ? "opacity-100" : "opacity-55 hover:opacity-85"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className={active ? "text-[#D29B5A]" : "text-white/70"}>
                        0{idx + 1}
                      </span>
                      <span className="text-[11px] text-white/60">
                        {getCategoryLabel(slide.category, lang)} · {slide.readingTime} {isAr ? "د" : "min"}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-1 text-sm font-medium text-white">
                      {slide.title[lang]}
                    </p>
                    <div className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-white/15">
                      <div
                        className={`h-full transition-all duration-300 ${
                          active ? "w-full bg-[#D29B5A]" : "w-0 bg-white/50 group-hover:w-1/3"
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 2. About Us / Editorial Vision */}
        <section className="mx-auto max-w-[1320px] px-4 py-16 sm:px-8 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <span className="text-xs font-semibold tracking-widest text-[#D29B5A] uppercase">
                {isAr ? "عن منصة مدار" : "About Midar"}
              </span>
              <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                {isAr
                  ? "نصوغ مستقبل القراءة والكتابة العربية بروح معمارية حديثة"
                  : "CRAFTING THE FUTURE OF MODERN EDITORIAL PUBLISHING"}
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm leading-relaxed text-[#171615]/75 dark:text-[#FAF8F5]/75 sm:text-base">
                {settings.siteTagline[lang]}
              </p>
            </div>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="overflow-hidden rounded-[24px] lg:col-span-7">
              <img
                src="/images/digital-minimalism.jpg"
                alt="Midar Editorial Space"
                className="h-[320px] w-full object-cover sm:h-[400px]"
              />
            </div>
            <div className="flex flex-col gap-5 lg:col-span-5">
              <div className="overflow-hidden rounded-[24px]">
                <img
                  src="/images/ai-human-craft.jpg"
                  alt="Editorial Craft"
                  className="h-[220px] w-full object-cover"
                />
              </div>
              <p className="text-sm leading-relaxed text-[#171615]/80 dark:text-[#FAF8F5]/80">
                {isAr
                  ? "منصة مستقلة تجمع بين جماليات التصميم المعماري وعمق المقالة التحريرية، لتمنح الكتّاب والقراء تجربة متوازنة وهادئة."
                  : "An independent publishing house uniting architectural clarity with deep editorial craft for writers and thoughtful readers."}
              </p>
              <div>
                <Link
                  href={`/${lang}/about`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#171615] px-5 py-3 text-xs font-semibold text-[#FAF8F5] transition-colors hover:bg-[#D29B5A] hover:text-[#171615] dark:bg-[#D29B5A] dark:text-[#171615]"
                >
                  <span>{isAr ? "المزيد عن مدار" : "More About Midar"}</span>
                  <DirectionArrow className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Featured Articles 2x2 Grid with Floating White Spec Panels */}
        <section className="mx-auto max-w-[1320px] px-4 py-12 sm:px-8 lg:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold tracking-widest text-[#D29B5A] uppercase">
              {isAr ? "إصدارات مختارة" : "Curated Editions"}
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              {isAr ? "مقالات مختارة بعناية" : "Featured Articles"}
            </h2>
            <p className="mt-3 text-sm text-[#171615]/70 dark:text-[#FAF8F5]/70">
              {isAr
                ? "استكشف أحدث الدراسات والمقالات المصممة لتمنحك قراءة عميقة وتجربة بصرية متكاملة."
                : "Explore our latest essays designed for clarity, depth, and architectural balance."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {categories.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                      active
                        ? "bg-[#171615] text-[#FAF8F5] dark:bg-[#D29B5A] dark:text-[#171615]"
                        : "border border-black/12 bg-white text-[#171615]/75 hover:border-[#D29B5A] dark:border-white/15 dark:bg-white/5 dark:text-[#FAF8F5]/80"
                    }`}
                  >
                    {isAr ? cat.ar : cat.en}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {gridArticles.map((article) => {
              const author = article.authorSnapshot ?? getAuthor(article.authorId);
              return (
                <Link
                  key={article.slug}
                  href={`/${lang}/articles/${article.slug}`}
                  className="group relative flex min-h-[430px] flex-col justify-between overflow-hidden rounded-[24px] bg-[#171615] p-5 shadow-lg transition-transform duration-300 hover:-translate-y-1 sm:p-6"
                >
                  <img
                    src={article.coverImage}
                    alt={article.title[lang]}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-[#171615]/85 via-[#171615]/25 to-[#171615]/60" />

                  <div className="relative z-10 max-w-md text-white">
                    <div className="flex items-center gap-2 text-xs text-white/80">
                      <span className="rounded-full bg-[#D29B5A] px-2.5 py-0.5 font-semibold text-[#171615]">
                        {getCategoryLabel(article.category, lang)}
                      </span>
                      <span>· {author.name[lang]}</span>
                    </div>
                    <h3 className="mt-3 text-xl font-bold leading-snug sm:text-2xl">
                      {article.title[lang]}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/80 sm:text-sm">
                      {article.excerpt[lang]}
                    </p>
                  </div>

                  {/* Signature Floating White Spec Panel */}
                  <div className="relative z-10 mt-8 rounded-2xl bg-white p-4 text-[#171615] shadow-xl">
                    <div className="flex items-center justify-between border-b border-black/8 pb-2.5">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#D29B5A]">
                        {article.featured
                          ? isAr ? "مقال العدد" : "Cover Essay"
                          : isAr ? "متاح للقراءة" : "Open Access"}
                      </span>
                      <span className="text-xs font-semibold text-[#171615]/60">
                        {formatDate(article.publishedAt, lang)}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                      <div>
                        <p className="text-[10px] text-[#171615]/55">
                          {isAr ? "وقت القراءة" : "Read Time"}
                        </p>
                        <p className="mt-0.5 text-sm font-bold">
                          {article.readingTime} {isAr ? "د" : "min"}
                        </p>
                      </div>
                      <div className="border-x border-black/8">
                        <p className="text-[10px] text-[#171615]/55">
                          {isAr ? "القراءات" : "Views"}
                        </p>
                        <p className="mt-0.5 text-sm font-bold">
                          {(article.views || 0).toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[#171615]/55">
                          {isAr ? "التصنيف" : "Category"}
                        </p>
                        <p className="mt-0.5 truncate text-sm font-bold">
                          {getCategoryLabel(article.category, lang)}
                        </p>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 4. Dark Contrast Interactive Pillars Section (#171615) */}
        <section className="bg-[#171615] py-16 text-[#FAF8F5] lg:py-24">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-6 lg:col-span-5">
                <div>
                  <span className="text-xs font-semibold tracking-widest text-[#D29B5A] uppercase">
                    {isAr ? "محاور مدار المصممة لعنايتك" : "OUR PILLARS TAILORED FOR YOU"}
                  </span>
                  <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-[#3B3937]">
                    <img
                      src={activePillar.image}
                      alt={activePillar.title}
                      className="h-52 w-full object-cover transition-all duration-500"
                    />
                    <div className="p-5">
                      <p className="text-sm leading-relaxed text-[#FAF8F5]/85">
                        {activePillar.summary}
                      </p>
                    </div>
                  </div>
                </div>
                <div>
                  <Link
                    href={`/${lang}/articles`}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#D29B5A] px-6 py-3.5 text-xs font-bold text-[#171615] transition-colors hover:bg-white"
                  >
                    <span>{isAr ? "استكشف جميع المقالات" : "Discover More Articles"}</span>
                    <DirectionArrow className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="flex flex-col justify-center divide-y divide-white/12 lg:col-span-7">
                {pillars.map((pillar, idx) => {
                  const active = idx === residiaPillarIdx;
                  return (
                    <button
                      key={pillar.id}
                      type="button"
                      onMouseEnter={() => setResidiaPillarIdx(idx)}
                      onClick={() => setResidiaPillarIdx(idx)}
                      className="group flex items-center justify-between gap-4 py-6 text-start transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <span className={`text-xs font-bold ${active ? "text-[#D29B5A]" : "text-white/40"}`}>
                          0{idx + 1}
                        </span>
                        <span
                          className={`text-2xl font-bold tracking-tight transition-colors sm:text-3xl ${
                            active ? "text-[#D29B5A]" : "text-white/75 group-hover:text-white"
                          }`}
                        >
                          {pillar.title}
                        </span>
                      </div>
                      <DirectionArrow
                        className={`h-5 w-5 shrink-0 transition-transform ${
                          active ? "text-[#D29B5A]" : "text-white/40 group-hover:text-white"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Impact & Bento Metrics Section */}
        <section className="mx-auto max-w-[1320px] px-4 py-16 sm:px-8 lg:py-24">
          <div className="mb-10 max-w-2xl">
            <span className="text-xs font-semibold tracking-widest text-[#D29B5A] uppercase">
              {isAr ? "تجربة القراء" : "READER EXPERIENCE"}
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              {isAr ? "مدار — مساحة صُمّمت للعمق والوضوح" : "Midar — a space designed for clarity"}
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-12">
            {/* White Rating Card */}
            <div className="flex flex-col justify-between rounded-[24px] border border-black/8 bg-white p-6 text-[#171615] shadow-sm md:col-span-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#171615]/50">
                {isAr ? "تقييم القرّاء" : "Reader Rating"}
              </div>
              <div className="my-4">
                <div className="text-4xl font-bold">4.9 <span className="text-lg text-[#171615]/45">/ 5.0</span></div>
                <div className="mt-2 flex gap-1 text-[#D29B5A]">★★★★★</div>
              </div>
              <p className="text-xs text-[#171615]/65">
                {isAr ? `أكثر من ${totalViews.toLocaleString()} قراءة موثقة` : `Over ${totalViews.toLocaleString()} verified reads`}
              </p>
            </div>

            {/* Warm Sand-Amber Stat Card */}
            <div className="flex flex-col justify-between rounded-[24px] bg-[#D29B5A] p-6 text-[#171615] md:col-span-3">
              <div className="text-xs font-bold uppercase tracking-wider">
                {isAr ? "معدل الإتمام" : "Completion Rate"}
              </div>
              <div className="my-4 text-4xl font-bold">98.8%</div>
              <p className="text-xs font-medium text-[#171615]/85">
                {isAr ? "متوسط إتمام المقالات من البداية حتى الخاتمة." : "Average reader completion across long-form essays."}
              </p>
            </div>

            {/* Dark Charcoal Quote Card */}
            <div className="flex flex-col justify-between rounded-[24px] bg-[#171615] p-6 text-[#FAF8F5] md:col-span-6">
              <div className="flex items-center justify-between">
                <span className="text-lg text-[#D29B5A]">★★★★★</span>
                <span className="text-3xl font-serif text-[#D29B5A]">“</span>
              </div>
              <p className="my-4 text-base font-medium leading-relaxed sm:text-lg">
                {isAr
                  ? "واجهة تجمع بين هدوء المجلات الورقية الفاخرة وسرعة الويب الحديث. تجربة القراءة هنا تجعل كل مقال يبدو كعمل معماري متكامل."
                  : "A rare blend of luxury print calm and modern web speed. Reading here feels like stepping into an architectural studio."}
              </p>
              <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                <span className="font-bold">{settings.contactOwnerName[lang]}</span>
                <span className="text-white/60">{settings.designerCredit[lang]}</span>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Latest Articles Asymmetric Split + Consultation Banner */}
        <section className="mx-auto max-w-[1320px] px-4 pb-20 sm:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold tracking-widest text-[#D29B5A] uppercase">
                {isAr ? "الأرشيف التحريري" : "Editorial Archive"}
              </span>
              <h2 className="mt-1 text-3xl font-bold tracking-tight">
                {isAr ? "اقرأ أحدث المقالات" : "Read our latest articles"}
              </h2>
            </div>
            <Link
              href={`/${lang}/articles`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#171615] px-5 py-2.5 text-xs font-semibold text-[#FAF8F5] hover:bg-[#D29B5A] hover:text-[#171615] dark:bg-[#D29B5A] dark:text-[#171615]"
            >
              <span>{isAr ? "عرض كل المقالات" : "Discover More Articles"}</span>
              <DirectionArrow className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {listFeatured && (
              <Link
                href={`/${lang}/articles/${listFeatured.slug}`}
                className="group relative flex min-h-[360px] items-end overflow-hidden rounded-[24px] p-5 lg:col-span-6"
              >
                <img
                  src={listFeatured.coverImage}
                  alt={listFeatured.title[lang]}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="relative z-10 max-w-md rounded-2xl bg-white p-5 text-[#171615] shadow-xl">
                  <div className="flex items-center gap-2 text-[11px] font-semibold text-[#D29B5A]">
                    <span>{getCategoryLabel(listFeatured.category, lang)}</span>
                    <span>·</span>
                    <span className="text-[#171615]/60">{formatDate(listFeatured.publishedAt, lang)}</span>
                  </div>
                  <h3 className="mt-2 text-lg font-bold leading-snug">
                    {listFeatured.title[lang]}
                  </h3>
                </div>
              </Link>
            )}

            <div className="flex flex-col justify-between divide-y divide-black/10 rounded-[24px] border border-black/8 bg-white p-6 text-[#171615] dark:divide-white/10 dark:border-white/10 dark:bg-[#3B3937] dark:text-[#FAF8F5] lg:col-span-6">
              {listRows.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${lang}/articles/${item.slug}`}
                  className="group flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <div>
                    <span className="text-[11px] font-semibold text-[#D29B5A]">
                      {getCategoryLabel(item.category, lang)} · {item.readingTime} {isAr ? "د" : "min"}
                    </span>
                    <h4 className="mt-1 text-base font-bold group-hover:text-[#D29B5A]">
                      {item.title[lang]}
                    </h4>
                  </div>
                  <DirectionArrow className="h-4 w-4 shrink-0 text-[#171615]/45 group-hover:text-[#D29B5A] dark:text-white/50" />
                </Link>
              ))}
            </div>
          </div>

          {/* Consultation / Contact Banner */}
          <div className="relative mt-16 overflow-hidden rounded-[28px] bg-[#171615] p-6 text-[#FAF8F5] sm:p-10 lg:p-12">
            <img
              src="/images/hero-architecture.png"
              alt="Contact Midar"
              className="absolute inset-0 h-full w-full object-cover opacity-35"
            />
            <div className="relative z-10 grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <span className="text-xs font-semibold tracking-widest text-[#D29B5A] uppercase">
                  {isAr ? "تواصل ومشاركة" : "BOOK A CONSULTATION"}
                </span>
                <h2 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
                  {isAr
                    ? "فكرتك القادمة تستحق أن تُنشر في مدار."
                    : "Your next story deserves the right platform."}
                </h2>
                <p className="mt-3 max-w-xl text-sm text-white/75">
                  {isAr
                    ? "سواء كنت كاتبًا ترغب بنشر مقالاتك أو تبحث عن تواصل مباشر معنا، نحن هنا دائمًا."
                    : "Whether you want to publish with us or reach out directly, we are always open to conversation."}
                </p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-xl lg:col-span-5">
                <h3 className="text-lg font-bold">
                  {isAr ? "تواصل مباشر مع الإدارة" : "Direct Advisor Contact"}
                </h3>
                <p className="mt-1 text-xs text-white/75">
                  {settings.contactOwnerName[lang]} · {settings.contactEmail}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href={`/${lang}/contact`}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#D29B5A] px-5 py-3 text-xs font-bold text-[#171615] hover:bg-white"
                  >
                    <span>{isAr ? "تواصل معنا الآن" : "Get in Touch"}</span>
                    <DirectionArrow className="h-4 w-4" />
                  </Link>
                  <Link
                    href={`/${lang}/write`}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    <span>{isAr ? "اكتب مقالًا" : "Write Article"}</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ==================== LAYOUT 2: CLASSIC MAGAZINE BROADSHEET ====================
  if (layoutMode === "magazine-broadsheet") {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
        {/* Top Broadsheet Split: Giant Cover Story + Vertical "In This Issue" Column */}
        {featured && (
          <section className="grid gap-8 border-b-2 border-[var(--text-primary)] pb-10 lg:grid-cols-12">
            <div className="lg:col-span-8 lg:border-e lg:border-[var(--border)] lg:pe-8">
              <div className="mb-3 flex items-center gap-3 text-xs font-semibold uppercase text-[var(--accent)]">
                <span>{dict.home.featuredBadge}</span>
                <span>·</span>
                <span>{getCategoryLabel(featured.category, lang)}</span>
                <span>·</span>
                <time dateTime={featured.publishedAt}>
                  {formatDate(featured.publishedAt, lang)}
                </time>
              </div>
              <Link href={`/${lang}/articles/${featured.slug}`}>
                <h1 className="text-3xl font-bold leading-[1.15] text-[var(--text-primary)] transition hover:text-[var(--accent)] sm:text-5xl">
                  {featured.title[lang]}
                </h1>
              </Link>
              <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                {featured.subtitle[lang]}
              </p>

              <Link href={`/${lang}/articles/${featured.slug}`} className="mt-6 block overflow-hidden border border-[var(--border)]">
                <img
                  src={featured.coverImage}
                  alt={featured.coverAlt[lang]}
                  className="aspect-[16/9] w-full object-cover transition duration-500 hover:scale-[1.02]"
                />
              </Link>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 text-xs">
                  <Avatar
                    avatarUrl={(featured.authorSnapshot ?? getAuthor(featured.authorId)).avatarUrl}
                    initials={(featured.authorSnapshot ?? getAuthor(featured.authorId)).initials}
                    accent={(featured.authorSnapshot ?? getAuthor(featured.authorId)).accent}
                    alt={featured.title[lang]}
                    className="h-8 w-8 text-[10px]"
                  />
                  <span className="font-semibold text-[var(--text-primary)]">
                    {(featured.authorSnapshot ?? getAuthor(featured.authorId)).name[lang]}
                  </span>
                  <span className="text-[var(--text-muted)]">· {featured.readingTime} {dict.home.minRead}</span>
                </div>
                <Link
                  href={`/${lang}/articles/${featured.slug}`}
                  className="inline-flex items-center gap-2 border border-[var(--text-primary)] px-5 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--text-primary)] hover:text-[var(--bg)]"
                >
                  <span>{dict.home.readArticle}</span>
                  <DirectionArrow className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Right Column: Broadsheet Index */}
            <aside className="flex flex-col justify-between lg:col-span-4">
              <div>
                <h2 className="border-b border-[var(--text-primary)] pb-2 text-xs font-bold tracking-wider uppercase text-[var(--text-primary)]">
                  {isAr ? "في هذا العدد" : "In This Issue"}
                </h2>
                <div className="divide-y divide-[var(--border)]">
                  {articles.slice(0, 5).map((item, idx) => (
                    <Link
                      key={item.slug}
                      href={`/${lang}/articles/${item.slug}`}
                      className="group block py-4"
                    >
                      <span className="text-[11px] font-bold text-[var(--accent)]">
                        0{idx + 1} · {getCategoryLabel(item.category, lang)}
                      </span>
                      <h3 className="mt-1 text-base font-semibold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                        {item.title[lang]}
                      </h3>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">
                        {(item.authorSnapshot ?? getAuthor(item.authorId)).name[lang]} · {item.readingTime} {dict.home.minRead}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>

              <Link
                href={`/${lang}/write`}
                className="mt-6 flex items-center justify-center gap-2 bg-[var(--text-primary)] py-3 text-xs font-semibold text-[var(--bg)] hover:bg-[var(--accent)] hover:text-white"
              >
                <PenIcon className="h-3.5 w-3.5" />
                <span>{isAr ? "ساهم بمقال في العدد القادم" : "Submit an Essay"}</span>
              </Link>
            </aside>
          </section>
        )}

        {/* Newspaper Column Grid */}
        <section className="pt-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              {dict.home.latestHeading}
            </h2>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`border px-3 py-1 text-xs font-semibold transition ${
                    selectedCategory === cat.id
                      ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg)]"
                      : "border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--text-primary)]"
                  }`}
                >
                  {cat[lang]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filteredArticles.map((article) => (
              <ArticleCard key={article.slug} article={article} lang={lang} />
            ))}
          </div>
        </section>
      </div>
    );
  }

  // ==================== LAYOUT 3: MINIMAL READING STREAM ====================
  if (layoutMode === "minimal-stream") {
    return (
      <div className="mx-auto max-w-3xl px-5 py-12 sm:py-16">
        <header className="border-b border-[var(--border)] pb-10">
          <p className="text-xs font-semibold text-[var(--accent)]">
            {dict.home.editionLabel}
          </p>
          <h1 className="mt-3 text-3xl font-bold leading-tight text-[var(--text-primary)] sm:text-5xl">
            {dict.home.heroHeadline}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
            {dict.home.heroSubtitle}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === cat.id
                    ? "bg-[var(--text-primary)] text-[var(--bg)]"
                    : "bg-[var(--surface)] text-[var(--text-secondary)] ring-1 ring-[var(--border)]"
                }`}
              >
                {cat[lang]}
              </button>
            ))}
          </div>
        </header>

        {/* Clean Single-Column Editorial Stream */}
        <div className="divide-y divide-[var(--border)]">
          {filteredArticles.map((article) => {
            const author = article.authorSnapshot ?? getAuthor(article.authorId);
            return (
              <article key={article.slug} className="group py-8">
                <div className="flex items-center gap-2.5 text-xs text-[var(--text-muted)]">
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
                  <span>·</span>
                  <span className="font-semibold text-[var(--accent)]">
                    {getCategoryLabel(article.category, lang)}
                  </span>
                  <span>·</span>
                  <time dateTime={article.publishedAt}>
                    {formatDate(article.publishedAt, lang)}
                  </time>
                </div>

                <div className="mt-3 grid gap-5 sm:grid-cols-12 sm:items-center">
                  <div className="sm:col-span-8">
                    <Link href={`/${lang}/articles/${article.slug}`}>
                      <h2 className="text-xl font-bold leading-snug text-[var(--text-primary)] transition group-hover:text-[var(--accent)] sm:text-2xl">
                        {article.title[lang]}
                      </h2>
                    </Link>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {article.excerpt[lang]}
                    </p>
                    <div className="mt-3 flex items-center gap-3 text-xs text-[var(--text-muted)]">
                      <span>{article.readingTime} {dict.home.minRead}</span>
                      <span>·</span>
                      <span>{article.views.toLocaleString("en-US")} {dict.home.views}</span>
                    </div>
                  </div>
                  <Link
                    href={`/${lang}/articles/${article.slug}`}
                    className="overflow-hidden rounded-xl border border-[var(--border)] sm:col-span-4"
                  >
                    <img
                      src={article.coverImage}
                      alt={article.coverAlt[lang]}
                      className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  // ==================== LAYOUT 4: BENTO MOSAIC ====================
  if (layoutMode === "bento-mosaic") {
    return (
      <div className="mx-auto max-w-[1280px] px-3 py-6 sm:px-6">
        {/* Asymmetric Bento Hero Grid */}
        <section className="grid gap-4 lg:grid-cols-12">
          {/* Big 2x2 Cover Tile */}
          {featured && (
            <Link
              href={`/${lang}/articles/${featured.slug}`}
              className="group relative flex min-h-[380px] flex-col justify-end overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-9 lg:col-span-7 lg:row-span-2"
            >
              <img
                src={featured.coverImage}
                alt={featured.coverAlt[lang]}
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
              <div className="relative z-10 text-white">
                <span className="inline-block rounded-xl bg-[var(--accent)] px-3 py-1 text-[11px] font-semibold">
                  {dict.home.featuredBadge} · {getCategoryLabel(featured.category, lang)}
                </span>
                <h1 className="mt-3 text-2xl font-bold leading-tight sm:text-4xl">
                  {featured.title[lang]}
                </h1>
                <p className="mt-2 line-clamp-2 max-w-xl text-sm text-white/80">
                  {featured.excerpt[lang]}
                </p>
              </div>
            </Link>
          )}

          {/* Top-Right Stat & Action Bento Tiles */}
          <div className="grid grid-cols-2 gap-4 lg:col-span-5">
            <div className="flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <span className="text-xs font-semibold text-[var(--accent)]">
                {isAr ? "إجمالي القراءات" : "Total Reads"}
              </span>
              <p className="mt-3 text-3xl font-bold text-[var(--text-primary)]">
                {(totalViews / 1000).toFixed(1)}K
              </p>
              <span className="mt-1 text-[11px] text-[var(--text-muted)]">
                {articles.length} {isAr ? "مقالًا منشورًا" : "published"}
              </span>
            </div>

            <Link
              href={`/${lang}/write`}
              className="flex flex-col justify-between rounded-3xl bg-[var(--accent)] p-5 text-white transition hover:opacity-95"
            >
              <PenIcon className="h-6 w-6" />
              <div>
                <p className="text-base font-bold">
                  {isAr ? "اكتب مقالة" : "Write Essay"}
                </p>
                <p className="mt-0.5 text-[11px] text-white/80">
                  {isAr ? "شارك أفكارك الآن" : "Publish to Midar"}
                </p>
              </div>
            </Link>
          </div>

          {/* Bottom-Right Secondary Bento Tile */}
          {secondaryPick && (
            <Link
              href={`/${lang}/articles/${secondaryPick.slug}`}
              className="group flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--accent)] lg:col-span-5"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--accent)]">
                  {dict.home.editorPicks}
                </span>
                <span className="text-[var(--text-muted)]">
                  {secondaryPick.readingTime} {dict.home.minRead}
                </span>
              </div>
              <div className="mt-3 flex items-center gap-4">
                <img
                  src={secondaryPick.coverImage}
                  alt={secondaryPick.coverAlt[lang]}
                  className="h-20 w-24 shrink-0 rounded-2xl object-cover"
                />
                <div className="min-w-0">
                  <h2 className="line-clamp-2 text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                    {secondaryPick.title[lang]}
                  </h2>
                  <p className="mt-1 line-clamp-1 text-xs text-[var(--text-muted)]">
                    {secondaryPick.excerpt[lang]}
                  </p>
                </div>
              </div>
            </Link>
          )}
        </section>

        {/* Category Tiles + Bento Grid */}
        <section className="mt-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              {dict.home.latestHeading}
            </h2>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                    selectedCategory === cat.id
                      ? "bg-[var(--accent)] text-white"
                      : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
                  }`}
                >
                  {cat[lang]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredArticles.map((article) => (
              <ArticleCard key={article.slug} article={article} lang={lang} />
            ))}
          </div>
        </section>
      </div>
    );
  }

  // ==================== LAYOUT 1 (DEFAULT): FLOATING GLASS SHOWCASE ====================
  return (
    <div className="px-3 pb-10 sm:px-6">
      <section className="md-shell md-rise relative mx-auto max-w-[1280px] overflow-hidden rounded-[28px] px-5 pt-7 pb-7 sm:rounded-[34px] sm:px-10 sm:pt-9 sm:pb-9">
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
                      <Avatar
                        key={auth.id}
                        avatarUrl={auth.avatarUrl}
                        initials={auth.initials}
                        accent={auth.accent}
                        alt={auth.name[lang]}
                        className="h-7 w-7 text-[10px] ring-2 ring-[#111315] dark:ring-white"
                      />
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

                <div className="mt-5 space-y-2 border-t border-[var(--border)] pt-4">
                  {thirdPick && (
                    <Link
                      href={`/${lang}/articles/${thirdPick.slug}`}
                      className="flex items-center justify-between gap-3 rounded-2xl p-2 transition hover:bg-[var(--surface-elevated)]/70"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Avatar
                          avatarUrl={(thirdPick.authorSnapshot ?? getAuthor(thirdPick.authorId)).avatarUrl}
                          initials={(thirdPick.authorSnapshot ?? getAuthor(thirdPick.authorId)).initials}
                          accent={(thirdPick.authorSnapshot ?? getAuthor(thirdPick.authorId)).accent}
                          alt={thirdPick.title[lang]}
                          className="h-9 w-9 text-[10px]"
                        />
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
