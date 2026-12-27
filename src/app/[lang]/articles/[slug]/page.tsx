import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAuthor, getTableOfContents } from "@/data/articles";
import {
  getPublishedArticleBySlug,
  getPublishedArticles,
} from "@/lib/serverStore";
import {
  formatDate,
  getCategoryLabel,
  getDictionary,
  isValidLang,
  type Lang,
} from "@/lib/i18n";
import { ArticleCard } from "@/components/ArticleCard";
import { Avatar } from "@/components/Avatar";
import {
  ArticleActions,
  ReadingProgressBar,
  TableOfContents,
} from "@/components/ArticleDetailClient";
import { NewsletterSection } from "@/components/NewsletterSection";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ClockIcon,
} from "@/components/Icons";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang: rawLang, slug } = await params;
  const lang: Lang = isValidLang(rawLang) ? rawLang : "ar";
  const article = getPublishedArticleBySlug(slug);
  if (!article) return {};
  return {
    title: article.title[lang],
    description: article.excerpt[lang],
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang: rawLang, slug } = await params;
  if (!isValidLang(rawLang)) notFound();
  const lang: Lang = rawLang;

  const allPublished = getPublishedArticles();
  const idx = allPublished.findIndex((a) => a.slug === slug);
  if (idx === -1) notFound();
  const article = allPublished[idx];

  const dict = getDictionary(lang);
  const author = article.authorSnapshot ?? getAuthor(article.authorId);
  const toc = getTableOfContents(article, lang);
  const prev = idx > 0 ? allPublished[idx - 1] : null;
  const next = idx < allPublished.length - 1 ? allPublished[idx + 1] : null;

  const sameCat = allPublished.filter(
    (a) => a.slug !== article.slug && a.category === article.category
  );
  const others = allPublished.filter(
    (a) => a.slug !== article.slug && a.category !== article.category
  );
  const related = [...sameCat, ...others].slice(0, 3);

  const BackArrow = lang === "ar" ? ArrowRightIcon : ArrowLeftIcon;
  const PrevArrow = lang === "ar" ? ArrowRightIcon : ArrowLeftIcon;
  const NextArrow = lang === "ar" ? ArrowLeftIcon : ArrowRightIcon;

  return (
    <>
      <ReadingProgressBar />

      <article className="mx-auto max-w-6xl px-5 pt-8 pb-12 sm:px-8 sm:pt-12">
        <Link
          href={`/${lang}/articles`}
          className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <BackArrow className="h-4 w-4" />
          <span>{dict.article.backToArticles}</span>
        </Link>

        <header className="mx-auto mt-8 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-[var(--text-muted)]">
            <Link
              href={`/${lang}/articles?category=${article.category}`}
              className="rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3 py-1 font-medium text-[var(--accent)] transition-colors hover:bg-[var(--accent)]/20"
            >
              {getCategoryLabel(article.category, lang)}
            </Link>
            <span>·</span>
            <time dateTime={article.publishedAt}>
              {formatDate(article.publishedAt, lang)}
            </time>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <ClockIcon className="h-3.5 w-3.5" />
              {article.readingTime} {dict.home.minRead}
            </span>
          </div>

          <h1 className="mt-5 text-3xl font-semibold leading-[1.22] text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
            {article.title[lang]}
          </h1>

          <p className="mt-5 text-lg leading-relaxed text-[var(--text-secondary)] sm:text-xl">
            {article.subtitle[lang]}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-[var(--border)] py-4">
            <div className="flex items-center gap-3">
              <Avatar
                avatarUrl={author.avatarUrl}
                initials={author.initials}
                accent={author.accent}
                alt={author.name[lang]}
                className="h-10 w-10 text-xs"
              />
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {author.name[lang]}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  {author.role[lang]}
                </p>
              </div>
            </div>

            <ArticleActions slug={article.slug} lang={lang} />
          </div>
        </header>

        <figure className="mx-auto mt-10 max-w-5xl">
          <div className="themed-card overflow-hidden border border-[var(--border)] bg-[var(--surface-elevated)]">
            <img
              src={article.coverImage}
              alt={article.coverAlt[lang]}
              className="aspect-[16/9] w-full object-cover"
            />
          </div>
        </figure>

        <div className="mx-auto mt-12 grid max-w-5xl gap-10 lg:grid-cols-12">
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24">
              <TableOfContents items={toc} title={dict.article.tableOfContents} />
            </div>
          </aside>

          <div className="article-prose space-y-6 text-base sm:text-[17px] lg:col-span-9 lg:max-w-[68ch]">
            {article.blocks.map((block, idx) => {
              if (block.type === "heading") {
                return (
                  <h2
                    key={block.id}
                    id={block.id}
                    className="pt-4 text-2xl font-semibold leading-snug text-[var(--text-primary)]"
                  >
                    {block.text[lang]}
                  </h2>
                );
              }
              if (block.type === "paragraph") {
                return <p key={idx}>{block.text[lang]}</p>;
              }
              if (block.type === "quote") {
                return (
                  <blockquote
                    key={idx}
                    className="my-8 rounded-2xl border-s-4 border-[var(--accent)] bg-[var(--surface)] px-6 py-5"
                  >
                    <p className="text-lg font-medium leading-relaxed text-[var(--text-primary)] sm:text-xl">
                      “{block.text[lang]}”
                    </p>
                    {block.cite && (
                      <footer className="mt-3 text-xs font-medium text-[var(--text-muted)]">
                        — {block.cite[lang]}
                      </footer>
                    )}
                  </blockquote>
                );
              }
              if (block.type === "callout") {
                return (
                  <div
                    key={idx}
                    className="my-8 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)]/80 p-6"
                  >
                    <p className="text-xs font-semibold text-[var(--accent)]">
                      {block.title[lang]}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-primary)] sm:text-base">
                      {block.text[lang]}
                    </p>
                  </div>
                );
              }
              if (block.type === "list") {
                return (
                  <ul key={idx} className="space-y-3 ps-5">
                    {block.items[lang].map((item, i) => (
                      <li
                        key={i}
                        className="list-disc leading-relaxed text-[var(--text-secondary)] marker:text-[var(--accent)]"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                );
              }
              return null;
            })}

            {article.tags[lang].length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-8">
                <span className="me-1 text-xs font-semibold text-[var(--text-muted)]">
                  {dict.article.tags}:
                </span>
                {article.tags[lang].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs text-[var(--text-secondary)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="themed-card mt-8 flex flex-col gap-4 border border-[var(--border)] bg-[var(--surface)] p-6 sm:flex-row sm:items-center">
              <Avatar
                avatarUrl={author.avatarUrl}
                initials={author.initials}
                accent={author.accent}
                alt={author.name[lang]}
                className="h-14 w-14 text-base"
              />
              <div>
                <p className="text-xs font-medium text-[var(--accent)]">
                  {dict.article.writtenBy}
                </p>
                <h3 className="mt-0.5 text-lg font-semibold text-[var(--text-primary)]">
                  {author.name[lang]}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {author.bio[lang]}
                </p>
              </div>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {prev ? (
                <Link
                  href={`/${lang}/articles/${prev.slug}`}
                  className="themed-card group flex flex-col border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--accent)]"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                    <PrevArrow className="h-3.5 w-3.5" />
                    {dict.article.previousArticle}
                  </span>
                  <span className="mt-2 text-sm font-semibold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                    {prev.title[lang]}
                  </span>
                </Link>
              ) : (
                <div />
              )}

              {next && (
                <Link
                  href={`/${lang}/articles/${next.slug}`}
                  className="themed-card group flex flex-col items-end border border-[var(--border)] bg-[var(--surface)] p-5 text-end transition-colors hover:border-[var(--accent)]"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                    {dict.article.nextArticle}
                    <NextArrow className="h-3.5 w-3.5" />
                  </span>
                  <span className="mt-2 text-sm font-semibold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                    {next.title[lang]}
                  </span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </article>

      <section className="mx-auto max-w-6xl border-t border-[var(--border)] px-5 py-14 sm:px-8 sm:py-16">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
            {dict.article.relatedHeading}
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {dict.article.relatedSubheading}
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((item) => (
            <ArticleCard key={item.slug} article={item} lang={lang} />
          ))}
        </div>
      </section>

      <NewsletterSection lang={lang} />
    </>
  );
}
