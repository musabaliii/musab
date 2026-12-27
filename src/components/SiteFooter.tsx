"use client";

import Link from "next/link";
import { categories, getDictionary, type Lang } from "@/lib/i18n";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { DirectContactCard } from "@/components/DirectContactCard";

export function SiteFooter({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  const isAr = lang === "ar";
  const otherLang: Lang = lang === "ar" ? "en" : "ar";
  const { settings } = useSiteSettings();

  return (
    <footer className="px-3 pt-4 pb-8 sm:px-6">
      <div className="md-glass mx-auto max-w-[1280px] rounded-[28px] px-6 py-10 sm:rounded-[32px] sm:px-10">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-6">
            <Link
              href={`/${lang}`}
              className="inline-flex items-center gap-2.5 text-[var(--text-primary)]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--text-primary)]">
                <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
              </span>
              <span className="text-lg font-semibold">
                {settings.siteName[lang]}
              </span>
              <span className="text-xs text-[var(--text-muted)]">
                {settings.siteName[otherLang]}
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              {settings.siteTagline[lang]}
            </p>
            <div className="pt-1">
              <p className="mb-2 text-xs font-semibold text-[var(--text-primary)]">
                {isAr
                  ? `تواصل مع ${settings.contactOwnerName.ar}`
                  : `Contact ${settings.contactOwnerName.en}`}
              </p>
              <DirectContactCard lang={lang} compact />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-6">
            <div>
              <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                {dict.footer.exploreTitle}
              </h3>
              <ul className="mt-3.5 space-y-2 text-sm text-[var(--text-secondary)]">
                <li>
                  <Link href={`/${lang}`} className="transition-colors hover:text-[var(--text-primary)]">
                    {dict.nav.home}
                  </Link>
                </li>
                <li>
                  <Link href={`/${lang}/articles`} className="transition-colors hover:text-[var(--text-primary)]">
                    {dict.nav.articles}
                  </Link>
                </li>
                <li>
                  <Link href={`/${lang}/about`} className="transition-colors hover:text-[var(--text-primary)]">
                    {dict.nav.about}
                  </Link>
                </li>
                <li>
                  <Link href={`/${lang}/contact`} className="transition-colors hover:text-[var(--text-primary)]">
                    {isAr ? "اتصل بنا" : "Contact"}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                {dict.footer.topicsTitle}
              </h3>
              <ul className="mt-3.5 space-y-2 text-sm text-[var(--text-secondary)]">
                {categories
                  .filter((c) => c.id !== "all")
                  .map((cat) => (
                    <li key={cat.id}>
                      <Link
                        href={`/${lang}/articles?category=${cat.id}`}
                        className="transition-colors hover:text-[var(--text-primary)]"
                      >
                        {cat[lang]}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                {isAr ? "المشاركة" : "Contribute"}
              </h3>
              <ul className="mt-3.5 space-y-2 text-sm text-[var(--text-secondary)]">
                <li>
                  <Link href={`/${lang}/write`} className="transition-colors hover:text-[var(--text-primary)]">
                    {isAr ? "اكتب مقالة جديدة" : "Write an Essay"}
                  </Link>
                </li>
                <li>
                  <Link href={`/${lang}/auth`} className="transition-colors hover:text-[var(--text-primary)]">
                    {isAr ? "تسجيل الدخول" : "Sign In"}
                  </Link>
                </li>
                <li>
                  <Link href={`/${lang}/dashboard`} className="transition-colors hover:text-[var(--text-primary)]">
                    {isAr ? "لوحة الكاتب" : "Writer Dashboard"}
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[var(--border)] pt-5 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center">
          <p>{dict.footer.copyright}</p>
          <p className="inline-flex items-center gap-2 font-semibold text-[var(--text-primary)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            <span>{settings.designerCredit[lang]}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
