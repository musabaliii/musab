import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, isValidLang, type Lang } from "@/lib/i18n";
import {
  getAllAuthors,
  getPublishedArticles,
  getSiteSettings,
} from "@/lib/serverStore";
import { ContactForm } from "@/components/ContactForm";
import { DirectContactCard } from "@/components/DirectContactCard";
import { Avatar } from "@/components/Avatar";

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
    title: dict.nav.about,
    description: dict.about.lead,
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  if (!isValidLang(rawLang)) notFound();
  const lang: Lang = rawLang;
  const isAr = lang === "ar";
  const dict = getDictionary(lang);
  const authors = getAllAuthors();
  const settings = getSiteSettings();
  const publishedCount = getPublishedArticles().length;

  const stats = [
    { value: isAr ? "٢" : "2", label: isAr ? "لغتان متكافئتان" : "Equal languages" },
    { value: String(publishedCount), label: isAr ? "مقالات منشورة" : "Published essays" },
    { value: String(authors.length), label: isAr ? "كتّاب ومساهمون" : "Writers & editors" },
    { value: isAr ? "٠" : "0", label: isAr ? "إعلانات مزعجة" : "Intrusive ads" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <section className="max-w-3xl">
        <p className="text-xs font-medium text-[var(--accent)]">
          {dict.about.eyebrow}
        </p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight text-[var(--text-primary)] sm:text-5xl">
          {dict.about.title}
        </h1>
        <p className="mt-5 text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
          {dict.about.lead}
        </p>
        <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 text-xs font-semibold text-[var(--text-primary)]">
          <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
          <span>{settings.designerCredit[lang]}</span>
        </p>
      </section>

      <section className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="themed-card border border-[var(--border)] bg-[var(--surface)] p-6 text-center"
          >
            <p className="text-3xl font-semibold text-[var(--text-primary)]">
              {stat.value}
            </p>
            <p className="mt-2 text-xs text-[var(--text-muted)]">{stat.label}</p>
          </div>
        ))}
      </section>

      <section className="mt-16 grid gap-10 border-t border-[var(--border)] pt-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
            {dict.about.missionTitle}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {dict.about.missionBody1}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {dict.about.missionBody2}
          </p>
        </div>

        <div className="lg:col-span-7">
          <h3 className="mb-5 text-xs font-semibold text-[var(--accent)]">
            {dict.about.valuesTitle}
          </h3>
          <div className="grid gap-4 sm:grid-cols-3">
            {dict.about.values.map((value, idx) => (
              <div
                key={value.title}
                className="themed-card border border-[var(--border)] bg-[var(--surface)] p-5"
              >
                <span className="text-xs font-semibold text-[var(--text-muted)]">
                  0{idx + 1}
                </span>
                <h4 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
                  {value.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-16 border-t border-[var(--border)] pt-14">
        <div className="max-w-xl">
          <h2 className="text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
            {dict.about.teamTitle}
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {dict.about.teamSubtitle}
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {authors.map((author) => (
            <div
              key={author.id}
              className="themed-card border border-[var(--border)] bg-[var(--surface)] p-6"
            >
              <Avatar
                avatarUrl={author.avatarUrl}
                initials={author.initials}
                accent={author.accent}
                alt={author.name[lang]}
                className="h-12 w-12 text-sm"
              />
              <h3 className="mt-4 text-base font-semibold text-[var(--text-primary)]">
                {author.name[lang]}
              </h3>
              <p className="mt-1 text-xs font-medium text-[var(--accent)]">
                {author.role[lang]}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                {author.bio[lang]}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        id="contact"
        className="md-shell mt-16 space-y-8 rounded-[28px] p-6 sm:rounded-[34px] sm:p-10"
      >
        <div>
          <h2 className="text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
            {dict.about.contactTitle}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {dict.about.contactSubtitle}
          </p>
        </div>
        <DirectContactCard lang={lang} />
        <div className="themed-card bg-[var(--surface)] p-6 sm:p-8">
          <ContactForm lang={lang} />
        </div>
      </section>
    </div>
  );
}
