import { notFound } from "next/navigation";
import { isValidLang, type Lang } from "@/lib/i18n";
import { getPublishedArticles } from "@/lib/serverStore";
import { HomeFeed } from "@/components/HomeFeed";
import { NewsletterSection } from "@/components/NewsletterSection";

export const dynamic = "force-dynamic";

export default async function LangHomePage({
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
      <HomeFeed lang={lang} articles={articles} />
      <NewsletterSection lang={lang} />
    </>
  );
}
