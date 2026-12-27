"use client";

import { useState, type FormEvent } from "react";
import { getDictionary, type Lang } from "@/lib/i18n";
import { CheckIcon } from "@/components/Icons";

export function NewsletterSection({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus("error");
      return;
    }
    setStatus("success");
    setEmail("");
  };

  return (
    <section className="mx-auto max-w-[1280px] px-3 py-10 sm:px-6 sm:py-14">
      <div className="md-shell relative overflow-hidden rounded-[28px] px-6 py-12 sm:rounded-[34px] sm:px-12 sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -end-24 h-64 w-64 rounded-full bg-[var(--accent)]/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -start-24 h-64 w-64 rounded-full bg-[var(--accent-secondary)]/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold text-[var(--accent)]">
            {dict.newsletter.eyebrow}
          </p>
          <h2 className="mt-3 text-2xl font-semibold leading-tight text-[var(--text-primary)] sm:text-4xl">
            {dict.newsletter.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {dict.newsletter.subtitle}
          </p>

          {status === "success" ? (
            <div className="mx-auto mt-7 inline-flex items-center gap-2.5 rounded-full bg-[var(--accent)]/12 px-5 py-3 text-sm font-semibold text-[var(--accent)]">
              <CheckIcon className="h-4 w-4 shrink-0" />
              <span>{dict.newsletter.success}</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="md-glass mx-auto mt-7 flex max-w-md flex-col gap-2 rounded-3xl p-2 sm:flex-row sm:rounded-full"
              noValidate
            >
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === "error") setStatus("idle");
                }}
                placeholder={dict.newsletter.placeholder}
                aria-label={dict.newsletter.placeholder}
                className="h-11 flex-1 bg-transparent px-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              <button
                type="submit"
                className="h-11 shrink-0 rounded-full bg-[var(--text-primary)] px-6 text-xs font-semibold text-[var(--bg)] transition hover:bg-[var(--accent)] hover:text-white"
              >
                {dict.newsletter.button}
              </button>
            </form>
          )}

          {status === "error" && (
            <p className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
              {dict.newsletter.error}
            </p>
          )}

          <p className="mt-4 text-xs text-[var(--text-muted)]">
            {dict.newsletter.note}
          </p>
        </div>
      </div>
    </section>
  );
}
