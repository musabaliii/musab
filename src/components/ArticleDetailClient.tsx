"use client";

import { useEffect, useState } from "react";
import { getDictionary, type Lang } from "@/lib/i18n";
import { useBookmarks } from "@/components/BookmarksProvider";
import { BookmarkIcon, CheckIcon, ShareIcon } from "@/components/Icons";

export function ReadingProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-50 h-0.5 bg-transparent"
    >
      <div
        className="h-full bg-[var(--accent)] transition-[width] duration-75"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export function ArticleActions({
  slug,
  lang,
}: {
  slug: string;
  lang: Lang;
}) {
  const dict = getDictionary(lang);
  const { isSaved, toggleSave } = useBookmarks();
  const [copied, setCopied] = useState(false);
  const saved = isSaved(slug);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => toggleSave(slug)}
        className={`inline-flex h-9 items-center gap-2 rounded-full border px-4 text-xs font-medium transition-colors ${
          saved
            ? "border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)]"
            : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--text-muted)] hover:text-[var(--text-primary)]"
        }`}
      >
        <BookmarkIcon className="h-3.5 w-3.5" filled={saved} />
        <span>{saved ? dict.article.saved : dict.article.save}</span>
      </button>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex h-9 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--text-muted)] hover:text-[var(--text-primary)]"
      >
        {copied ? (
          <>
            <CheckIcon className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
            <span className="text-[var(--accent-secondary)]">
              {dict.article.linkCopied}
            </span>
          </>
        ) : (
          <>
            <ShareIcon className="h-3.5 w-3.5" />
            <span>{dict.article.share}</span>
          </>
        )}
      </button>
    </div>
  );
}

export function TableOfContents({
  items,
  title,
}: {
  items: Array<{ id: string; text: string }>;
  title: string;
}) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");

  useEffect(() => {
    if (items.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target.id) {
          setActiveId(visible.target.id);
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
    );
    items.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <nav aria-label={title} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <p className="mb-3 text-xs font-semibold text-[var(--text-primary)]">
        {title}
      </p>
      <ul className="space-y-2 border-s border-[var(--border)]">
        {items.map((item) => {
          const active = activeId === item.id;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={`-ms-px block border-s-2 py-0.5 ps-3.5 text-sm leading-snug transition-colors ${
                  active
                    ? "border-[var(--accent)] font-medium text-[var(--text-primary)]"
                    : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {item.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
