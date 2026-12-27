"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getDictionary, type Lang } from "@/lib/i18n";
import type { StoredArticle } from "@/lib/types";
import { useTheme } from "@/components/ThemeProvider";
import { useBookmarks } from "@/components/BookmarksProvider";
import { useAuth } from "@/components/AuthProvider";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { SearchModal } from "@/components/SearchModal";
import { Avatar } from "@/components/Avatar";
import {
  BookmarkIcon,
  CloseIcon,
  GlobeIcon,
  MenuIcon,
  MoonIcon,
  PenIcon,
  SearchIcon,
  SunIcon,
  UserIcon,
} from "@/components/Icons";

export function SiteHeader({
  lang,
  articles,
}: {
  lang: Lang;
  articles: StoredArticle[];
}) {
  const dict = getDictionary(lang);
  const isAr = lang === "ar";
  const pathname = usePathname() || `/${lang}`;
  const { theme, toggleTheme } = useTheme();
  const { savedSlugs } = useBookmarks();
  const { user } = useAuth();
  const { settings } = useSiteSettings();

  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const otherLang: Lang = lang === "ar" ? "en" : "ar";
  const switchedHref = pathname.startsWith(`/${lang}`)
    ? `/${otherLang}${pathname.slice(lang.length + 1)}`
    : `/${otherLang}`;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const navLinks = [
    { href: `/${lang}`, label: dict.nav.home, exact: true },
    { href: `/${lang}/articles`, label: dict.nav.articles, exact: false },
    { href: `/${lang}/write`, label: isAr ? "اكتب مقالًا" : "Write", exact: true },
    { href: `/${lang}/about`, label: dict.nav.about, exact: true },
    { href: `/${lang}/contact`, label: isAr ? "اتصل بنا" : "Contact", exact: true },
  ];

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  return (
    <>
      <header className="sticky top-0 z-40 px-3 pt-3 pb-2 sm:px-6">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3">
          {/* Brand Mark */}
          <Link
            href={`/${lang}`}
            className="md-glass group flex h-11 shrink-0 items-center gap-2.5 rounded-full px-4 text-[var(--text-primary)] transition hover:scale-[1.01]"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--text-primary)] text-[var(--bg)] transition-transform duration-300 group-hover:rotate-45">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
            </span>
            <span className="text-[15px] font-semibold leading-none">
              {settings.siteName[lang]}
            </span>
            <span className="hidden text-[11px] font-medium text-[var(--text-muted)] sm:inline">
              {settings.siteName[otherLang]}
            </span>
          </Link>

          {/* Centered Floating Capsule Nav (no admin link exposed publicly) */}
          <nav
            className="md-glass hidden h-11 items-center gap-1 rounded-full p-1 lg:flex"
            aria-label="Main navigation"
          >
            {navLinks.map((link) => {
              const active = isActive(link.href, link.exact);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 ${
                    active
                      ? "bg-[var(--text-primary)] text-[var(--bg)] shadow-sm"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Pills */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={dict.nav.search}
              className="md-glass flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
            >
              <SearchIcon className="h-4 w-4" />
            </button>

            <Link
              href={`/${lang}/articles?saved=1`}
              aria-label={dict.nav.saved}
              title={dict.nav.saved}
              className="md-glass relative hidden h-10 w-10 items-center justify-center rounded-full text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] sm:flex"
            >
              <BookmarkIcon className="h-4 w-4" filled={savedSlugs.length > 0} />
              {savedSlugs.length > 0 && (
                <span className="absolute -top-0.5 -end-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] font-semibold text-white">
                  {savedSlugs.length}
                </span>
              )}
            </Link>

            <Link
              href={switchedHref}
              title={dict.nav.switchLangTitle}
              aria-label={dict.nav.switchLangTitle}
              className="md-glass flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:scale-[1.02]"
            >
              <GlobeIcon className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
              <span>{dict.nav.switchLang}</span>
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? dict.nav.lightMode : dict.nav.darkMode}
              title={theme === "dark" ? dict.nav.lightMode : dict.nav.darkMode}
              className="md-glass flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
            >
              {theme === "dark" ? (
                <SunIcon className="h-4 w-4" />
              ) : (
                <MoonIcon className="h-4 w-4" />
              )}
            </button>

            {user ? (
              <Link
                href={`/${lang}/dashboard`}
                title={isAr ? "لوحتي الخاصة" : "My Dashboard"}
                className="md-glass hidden h-10 items-center gap-2 rounded-full ps-1.5 pe-3 text-xs font-semibold text-[var(--text-primary)] transition hover:scale-[1.02] sm:flex"
              >
                <Avatar
                  avatarUrl={user.avatarUrl}
                  initials={user.initials}
                  accent={user.accent}
                  alt={user.name[lang]}
                  className="h-7 w-7 text-[10px]"
                />
                <span className="hidden max-w-20 truncate xl:inline">
                  {isAr ? "لوحتي" : "Space"}
                </span>
              </Link>
            ) : (
              <Link
                href={`/${lang}/auth`}
                className="hidden h-10 items-center gap-1.5 rounded-full bg-[var(--text-primary)] px-4 text-xs font-semibold text-[var(--bg)] shadow-md shadow-black/15 transition hover:opacity-90 sm:inline-flex"
              >
                <UserIcon className="h-3.5 w-3.5" />
                <span>{isAr ? "دخول" : "Log in"}</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? dict.nav.closeMenu : dict.nav.openMenu}
              className="md-glass flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-primary)] lg:hidden"
            >
              {menuOpen ? <CloseIcon className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md-glass mx-auto mt-2 max-w-[1280px] rounded-3xl p-4 lg:hidden">
            <nav className="flex flex-col gap-1">
              {navLinks.map((link) => {
                const active = isActive(link.href, link.exact);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`rounded-2xl px-4 py-2.5 text-sm transition-colors ${
                      active
                        ? "bg-[var(--text-primary)] font-medium text-[var(--bg)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              {user ? (
                <Link
                  href={`/${lang}/dashboard`}
                  className="flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]"
                >
                  <PenIcon className="h-4 w-4" />
                  <span>{isAr ? "لوحة تحكمي" : "My Dashboard"}</span>
                </Link>
              ) : (
                <Link
                  href={`/${lang}/auth`}
                  className="flex items-center gap-2 rounded-2xl bg-[var(--text-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--bg)]"
                >
                  <UserIcon className="h-4 w-4" />
                  <span>{isAr ? "تسجيل الدخول / حساب جديد" : "Sign In / Join"}</span>
                </Link>
              )}
            </nav>
          </div>
        )}
      </header>

      <SearchModal
        lang={lang}
        articles={articles}
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
      />
    </>
  );
}
