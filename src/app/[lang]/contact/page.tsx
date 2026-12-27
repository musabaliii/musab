import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLang, type Lang } from "@/lib/i18n";
import { DirectContactCard } from "@/components/DirectContactCard";
import { ContactForm } from "@/components/ContactForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: rawLang } = await params;
  const isAr = rawLang !== "en";
  return {
    title: isAr ? "اتصل بنا" : "Contact Us",
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  if (!isValidLang(rawLang)) notFound();
  const lang: Lang = rawLang;
  const isAr = lang === "ar";

  return (
    <div className="mx-auto max-w-[1280px] px-3 py-8 sm:px-6 sm:py-12">
      <section className="md-shell rounded-[28px] p-6 sm:rounded-[34px] sm:p-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[var(--accent)]">
            {isAr ? "اتصل بنا" : "Contact Us"}
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-[var(--text-primary)] sm:text-5xl">
            {isAr ? "تواصل مباشرة مع مصعب الابراهيمي" : "Reach Musab Al-Ibrahimi Directly"}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {isAr
              ? "اختر وسيلة التواصل المناسبة لك للاتصال الهاتفي المباشر أو عبر واتساب أو البريد الإلكتروني، أو أرسل رسالتك عبر النموذج أدناه."
              : "Choose your preferred way to call directly, chat on WhatsApp, email, or submit a message below."}
          </p>
        </div>

        <div className="mt-8">
          <DirectContactCard lang={lang} />
        </div>

        <div className="themed-card mt-10 bg-[var(--surface)] p-6 sm:p-8">
          <h2 className="mb-5 text-lg font-semibold text-[var(--text-primary)]">
            {isAr ? "أرسل رسالة مباشرة" : "Send a Message"}
          </h2>
          <ContactForm lang={lang} />
        </div>
      </section>
    </div>
  );
}
