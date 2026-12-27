import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLang, type Lang } from "@/lib/i18n";
import { AuthPanel } from "@/components/AuthPanel";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: rawLang } = await params;
  const isAr = rawLang !== "en";
  return {
    title: isAr ? "تسجيل الدخول والانضمام" : "Sign In & Join",
  };
}

export default async function AuthPage({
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
      <AuthPanel lang={lang} />
    </Suspense>
  );
}
