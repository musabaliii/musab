import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, isValidLang, type Lang } from "@/lib/i18n";
import { getPublishedArticles } from "@/lib/serverStore";
import { ArticlesArchive } from "@/components/ArticlesArchive";
import { NewsletterSection } from "@/components/NewsletterSection";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: rawLang } = await params;
  const lang: Lang = isValidLang(rawLang) ? rawLang : "ar";
  const dict = getDictionary(lang);
  return {
    title: dict.archive.title,
    description: dict.archive.subtitle,
  };
}

export default async function ArticlesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  if (!isValidLang(rawLang)) notFound();
  const lang: Lang = rawLang;
  const articles = getPublishedArticles();

  return (
    <>
      <Suspense
        fallback={
          <div className="mx-auto max-w-6xl px-5 py-20 text-center text-sm text-[var(--text-muted)] sm:px-8">
            ...
          </div>
        }
      >
        <ArticlesArchive lang={lang} articles={articles} />
      </Suspense>
      <NewsletterSection lang={lang} />
    </>
  );
}
