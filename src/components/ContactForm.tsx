"use client";

import { useState, type FormEvent } from "react";
import { getDictionary, type Lang } from "@/lib/i18n";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { CheckIcon, MailIcon } from "@/components/Icons";

export function ContactForm({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  const isAr = lang === "ar";
  const { settings } = useSiteSettings();
  const recipientEmail = settings.contactEmail;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [lastMailto, setLastMailto] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (
      !name.trim() ||
      !message.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      setStatus("error");
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim() || (isAr ? "رسالة من صفحة اتصل بنا" : "Contact Form Message"),
          message: message.trim(),
        }),
      });
      if (!res.ok) {
        setStatus("error");
        return;
      }

      const mailtoHref = `mailto:${recipientEmail}?subject=${encodeURIComponent(
        subject.trim() || (isAr ? "رسالة من موقع مدار" : "Message from Midar")
      )}&body=${encodeURIComponent(
        `${message.trim()}\n\n— ${name.trim()} (${email.trim()})`
      )}`;
      setLastMailto(mailtoHref);
      setStatus("success");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setStatus("error");
    } finally {
      setSending(false);
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-2xl border border-[var(--accent-secondary)]/30 bg-[var(--accent-secondary)]/10 p-6 text-center">
        <span className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent-secondary)] text-white">
          <CheckIcon className="h-5 w-5" />
        </span>
        <p className="text-sm font-medium text-[var(--text-primary)]">
          {dict.about.contactSuccess}
        </p>
        <p className="mt-2 text-xs text-[var(--text-secondary)]">
          {isAr
            ? "حُفظت رسالتك في صندوق وارد الإدارة المربوط بالبريد:"
            : "Saved to the admin inbox linked to:"}{" "}
          <span className="font-semibold text-[var(--text-primary)]" dir="ltr">
            {recipientEmail}
          </span>
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <a
            href={lastMailto}
            className="inline-flex h-9 items-center gap-2 rounded-full bg-[var(--text-primary)] px-4 text-xs font-medium text-[var(--bg)] hover:opacity-90"
          >
            <MailIcon className="h-3.5 w-3.5" />
            <span>{isAr ? "إرسال نسخة عبر تطبيق البريد" : "Also send via Email App"}</span>
          </a>
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="h-9 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-xs font-medium text-[var(--text-primary)]"
          >
            {isAr ? "إرسال رسالة أخرى" : "Send another message"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-xs">
        <span className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
          <MailIcon className="h-4 w-4 text-[var(--accent)]" />
          <span>{isAr ? "البريد المستلم للرسائل:" : "Messages delivered to:"}</span>
        </span>
        <a
          href={`mailto:${recipientEmail}`}
          dir="ltr"
          className="font-semibold text-[var(--accent)] underline-offset-4 hover:underline"
        >
          {recipientEmail}
        </a>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            {dict.about.nameLabel}
          </label>
          <input
            id="contact-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (status === "error") setStatus("idle");
            }}
            placeholder={dict.about.namePlaceholder}
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            {dict.about.emailLabel}
          </label>
          <input
            id="contact-email"
            type="email"
            dir="ltr"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status === "error") setStatus("idle");
            }}
            placeholder={dict.about.emailPlaceholder}
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-subject"
          className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
        >
          {isAr ? "موضوع الرسالة (اختياري)" : "Subject (optional)"}
        </label>
        <input
          id="contact-subject"
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder={isAr ? "مثال: اقتراح مقال أو تعاون" : "e.g. Essay pitch or feedback"}
          className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
        >
          {dict.about.messageLabel}
        </label>
        <textarea
          id="contact-message"
          rows={4}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (status === "error") setStatus("idle");
          }}
          placeholder={dict.about.messagePlaceholder}
          className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
        />
      </div>

      {status === "error" && (
        <p className="text-xs font-medium text-red-600 dark:text-red-400">
          {dict.about.contactError}
        </p>
      )}

      <button
        type="submit"
        disabled={sending}
        className="inline-flex h-11 items-center justify-center rounded-full bg-[var(--text-primary)] px-7 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {sending
          ? isAr
            ? "جارٍ الإرسال..."
            : "Sending..."
          : dict.about.sendButton}
      </button>
    </form>
  );
}
