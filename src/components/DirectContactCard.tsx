"use client";

import { type Lang } from "@/lib/i18n";
import { formatWhatsAppNumber } from "@/lib/types";
import { useSiteSettings } from "@/components/SiteSettingsProvider";

export function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.82 14.01c-.25.7-1.45 1.33-2 1.41-.51.08-1.15.11-1.86-.11-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.29-5.06-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.25.6.84 2.05.91 2.2.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.3.76 1.26 1.64 2.04 1.13 1 2.08 1.32 2.38 1.46.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.34.07.13.07.72-.18 1.42Z" />
    </svg>
  );
}

export function PhoneIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92Z" />
    </svg>
  );
}

export function DirectMailIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="16" x="2" y="4" rx="2.5" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

export function DirectContactCard({
  lang,
  compact = false,
}: {
  lang: Lang;
  compact?: boolean;
}) {
  const isAr = lang === "ar";
  const { settings } = useSiteSettings();
  const owner = settings.contactOwnerName[lang] || (isAr ? "مصعب الابراهيمي" : "Musab Al-Ibrahimi");
  const phone = settings.contactPhone || "+9647810115060";
  const waNumber = formatWhatsAppNumber(phone);
  const email = settings.contactEmail || "musab742000@googlemail.com";

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={`https://wa.me/${waNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          title={isAr ? `واتساب: ${phone}` : `WhatsApp: ${phone}`}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#25D366] px-4 text-xs font-semibold text-white shadow-sm transition hover:scale-[1.03] hover:bg-[#1ebe5a]"
        >
          <WhatsAppIcon className="h-4 w-4" />
          <span>{isAr ? "واتساب" : "WhatsApp"}</span>
        </a>
        <a
          href={`tel:${phone}`}
          title={isAr ? `اتصال مباشر: ${phone}` : `Call: ${phone}`}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--text-primary)] px-4 text-xs font-semibold text-[var(--bg)] shadow-sm transition hover:scale-[1.03] hover:opacity-90"
        >
          <PhoneIcon className="h-4 w-4" />
          <span dir="ltr">{phone}</span>
        </a>
        <a
          href={`mailto:${email}`}
          title={isAr ? `بريد إلكتروني: ${email}` : `Email: ${email}`}
          className="md-glass inline-flex h-10 items-center gap-2 rounded-full px-4 text-xs font-semibold text-[var(--text-primary)] transition hover:scale-[1.03] hover:text-[var(--accent)]"
        >
          <DirectMailIcon className="h-4 w-4 text-[var(--accent)]" />
          <span>{isAr ? "البريد" : "Email"}</span>
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3.5">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent)] text-sm font-bold text-white shadow-md shadow-black/10">
          MI
        </span>
        <div>
          <p className="text-xs font-medium text-[var(--accent)]">
            {isAr ? "التواصل المباشر مع الإدارة" : "Direct Contact"}
          </p>
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">
            {owner}
          </h3>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {/* WhatsApp */}
        <a
          href={`https://wa.me/${waNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-3.5 rounded-2xl border border-[#25D366]/25 bg-[#25D366]/10 p-4 transition-all hover:-translate-y-0.5 hover:bg-[#25D366] hover:text-white"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#25D366] text-white shadow-sm transition group-hover:bg-white group-hover:text-[#25D366]">
            <WhatsAppIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#15803d] group-hover:text-white dark:text-[#4ade80]">
              {isAr ? "واتساب مباشر" : "WhatsApp"}
            </p>
            <p
              dir="ltr"
              className="mt-0.5 truncate text-xs font-medium text-[var(--text-primary)] group-hover:text-white"
            >
              {phone}
            </p>
          </div>
        </a>

        {/* Phone Call */}
        <a
          href={`tel:${phone}`}
          className="group flex items-center gap-3.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)]/80 p-4 transition-all hover:-translate-y-0.5 hover:bg-[var(--text-primary)] hover:text-[var(--bg)]"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--text-primary)] text-[var(--bg)] shadow-sm transition group-hover:bg-[var(--bg)] group-hover:text-[var(--text-primary)]">
            <PhoneIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[var(--text-secondary)] group-hover:text-[var(--bg)]/80">
              {isAr ? "اتصال هاتفي مباشر" : "Direct Call"}
            </p>
            <p
              dir="ltr"
              className="mt-0.5 truncate text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--bg)]"
            >
              {phone}
            </p>
          </div>
        </a>

        {/* Email */}
        <a
          href={`mailto:${email}`}
          className="group flex items-center gap-3.5 rounded-2xl border border-[var(--accent)]/25 bg-[var(--accent)]/10 p-4 transition-all hover:-translate-y-0.5 hover:bg-[var(--accent)] hover:text-white"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent)] text-white shadow-sm transition group-hover:bg-white group-hover:text-[var(--accent)]">
            <DirectMailIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[var(--accent)] group-hover:text-white">
              {isAr ? "البريد الإلكتروني" : "Email"}
            </p>
            <p
              dir="ltr"
              className="mt-0.5 truncate text-xs font-medium text-[var(--text-primary)] group-hover:text-white"
            >
              {email}
            </p>
          </div>
        </a>
      </div>
    </div>
  );
}
