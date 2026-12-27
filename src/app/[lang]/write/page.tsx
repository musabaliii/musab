import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLang, type Lang } from "@/lib/i18n";
import { ArticleEditor } from "@/components/ArticleEditor";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: rawLang } = await params;
  const isAr = rawLang !== "en";
  return {
    title: isAr ? "كتابة مقالة جديدة" : "Write New Essay",
  };
}

export default async function WritePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  if (!isValidLang(rawLang)) notFound();
  const lang: Lang = rawLang;

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-5 py-20 text-center text-sm text-[var(--text-muted)]">
          ...
        </div>
      }
    >
      <ArticleEditor lang={lang} />
    </Suspense>
  );
}
