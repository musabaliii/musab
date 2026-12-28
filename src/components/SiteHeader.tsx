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
  const layoutMode = settings.layoutMode ?? "glass-showcase";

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

  // ==================== LAYOUT 6: CARTIVELLE GALLERY NAVBAR ====================
  if (layoutMode === "cartivelle-gallery") {
    return (
      <>
        <header className="sticky top-0 z-40 border-b border-black/8 bg-white text-[#222321] dark:border-white/10 dark:bg-[#222321] dark:text-white">
          {/* Top Electric Cobalt Announcement Strip */}
          <div className="bg-[#173FD6] px-4 py-1.5 text-center text-[11px] font-semibold tracking-widest text-white uppercase">
            {isAr
              ? `${settings.siteName.ar} · ${settings.siteTagline.ar}`
              : `${settings.siteName.en.toUpperCase()} · ${settings.siteTagline.en.toUpperCase()}`}
          </div>

          {/* 3-Zone White Gallery Navbar */}
          <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
            {/* Left Primary Links */}
            <nav className="hidden items-center gap-5 lg:flex">
              {navLinks.map((link) => {
                const active = isActive(link.href, link.exact);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`text-xs font-medium tracking-wide transition-colors ${
                      active
                        ? "text-[#173FD6] underline underline-offset-4 dark:text-white"
                        : "text-[#222321]/75 hover:text-[#222321] dark:text-white/75 dark:hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Center Geometric Uppercase Wordmark */}
            <Link
              href={`/${lang}`}
              className="text-xl font-bold tracking-[0.18em] text-[#222321] uppercase dark:text-white sm:text-2xl"
            >
              {settings.siteName[lang]}
            </Link>

            {/* Right Utility Icons + Cobalt Badge */}
            <div className="flex items-center gap-2.5">
              <Link
                href={switchedHref}
                className="hidden rounded-full border border-black/12 px-3 py-1 text-[11px] font-semibold text-[#222321] hover:border-[#222321] dark:border-white/20 dark:text-white sm:inline-flex"
              >
                {otherLang.toUpperCase()}
              </Link>
              <span className="hidden h-4 w-px bg-black/12 dark:bg-white/15 sm:inline-block" />
              <Link
                href={`/${lang}/articles?saved=1`}
                aria-label={dict.nav.saved}
                className="relative flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#F6F6F6] dark:hover:bg-white/10"
              >
                <BookmarkIcon className="h-4 w-4" />
                <span className="absolute -top-0.5 -end-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#173FD6] px-1 text-[9px] font-bold text-white">
                  {savedSlugs.length}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label={dict.nav.search}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#F6F6F6] dark:hover:bg-white/10"
              >
                <SearchIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === "dark" ? dict.nav.lightMode : dict.nav.darkMode}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#F6F6F6] dark:hover:bg-white/10"
              >
                {theme === "dark" ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
              </button>
              {user ? (
                <Link href={`/${lang}/dashboard`} className="flex items-center">
                  <Avatar avatarUrl={user.avatarUrl} initials={user.initials} accent={user.accent} alt={user.name[lang]} className="h-7 w-7 text-[10px]" />
                </Link>
              ) : (
                <Link
                  href={`/${lang}/auth`}
                  aria-label={isAr ? "دخول" : "Account"}
                  className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#F6F6F6] dark:hover:bg-white/10"
                >
                  <UserIcon className="h-4 w-4" />
                </Link>
              )}
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label={menuOpen ? dict.nav.closeMenu : dict.nav.openMenu}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#F6F6F6] lg:hidden"
              >
                {menuOpen ? <CloseIcon className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {menuOpen && (
            <div className="border-t border-black/8 bg-white px-4 py-3 dark:border-white/10 dark:bg-[#222321] lg:hidden">
              <nav className="flex flex-col gap-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`rounded-full px-4 py-2 text-xs font-medium ${
                      isActive(link.href, link.exact)
                        ? "bg-[#222321] text-white dark:bg-white dark:text-[#222321]"
                        : "text-[#222321]/80 hover:bg-[#F6F6F6] dark:text-white/80"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>
          )}
        </header>

        <SearchModal lang={lang} articles={articles} open={searchOpen} onClose={() => setSearchOpen(false)} />
      </>
    );
  }

  // ==================== LAYOUT 5: RESIDIA ARCHITECTURAL FLOATING BAR ====================
  if (layoutMode === "residia-architectural") {
    return (
      <>
        <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
          <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 rounded-2xl border border-black/8 bg-[#FAF8F5]/80 px-4 py-2.5 shadow-[0_8px_32px_rgba(23,22,21,0.08)] backdrop-blur-xl dark:border-white/12 dark:bg-[#171615]/80">
            {/* Brand Mark: Triple Chevron / Architectural Roofline */}
            <Link
              href={`/${lang}`}
              className="flex shrink-0 items-center gap-2.5 text-[#171615] dark:text-[#FAF8F5]"
            >
              <svg viewBox="0 0 28 24" fill="none" className="h-6 w-7 text-[#D29B5A]" aria-hidden="true">
                <path d="M2 18L14 6L26 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M7 21L14 14L21 21" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M10 9L14 5L18 9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
              </svg>
              <span className="text-lg font-bold tracking-tight">
                {settings.siteName[lang]}
              </span>
            </Link>

            {/* Center Links */}
            <nav className="hidden items-center gap-6 lg:flex">
              {navLinks.slice(0, 4).map((link) => {
                const active = isActive(link.href, link.exact);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`text-sm font-medium transition-colors ${
                      active
                        ? "text-[#D29B5A]"
                        : "text-[#171615]/75 hover:text-[#171615] dark:text-[#FAF8F5]/80 dark:hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right Utility + Solid Charcoal Contact CTA */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label={dict.nav.search}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#171615]/75 transition-colors hover:bg-black/5 dark:text-[#FAF8F5]/80 dark:hover:bg-white/10"
              >
                <SearchIcon className="h-4 w-4" />
              </button>
              <Link
                href={switchedHref}
                className="flex h-9 items-center rounded-xl px-2.5 text-xs font-semibold text-[#171615]/80 transition-colors hover:bg-black/5 dark:text-[#FAF8F5]/80 dark:hover:bg-white/10"
              >
                {otherLang.toUpperCase()}
              </Link>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === "dark" ? dict.nav.lightMode : dict.nav.darkMode}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#171615]/75 transition-colors hover:bg-black/5 dark:text-[#FAF8F5]/80 dark:hover:bg-white/10"
              >
                {theme === "dark" ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
              </button>
              {user ? (
                <Link
                  href={`/${lang}/dashboard`}
                  className="hidden items-center gap-1.5 rounded-xl border border-black/10 px-3 py-1.5 text-xs font-semibold text-[#171615] hover:border-[#D29B5A] dark:border-white/15 dark:text-[#FAF8F5] sm:flex"
                >
                  <Avatar avatarUrl={user.avatarUrl} initials={user.initials} accent={user.accent} alt={user.name[lang]} className="h-6 w-6 text-[9px]" />
                  <span>{user.name[lang]}</span>
                </Link>
              ) : (
                <Link
                  href={`/${lang}/auth`}
                  className="hidden rounded-xl border border-black/15 px-3 py-2 text-xs font-semibold text-[#171615] transition-colors hover:bg-black/5 dark:border-white/20 dark:text-[#FAF8F5] sm:inline-flex"
                >
                  {isAr ? "دخول" : "Sign In"}
                </Link>
              )}
              <Link
                href={`/${lang}/contact`}
                className="hidden rounded-xl bg-[#171615] px-4 py-2 text-xs font-semibold text-[#FAF8F5] transition-colors hover:bg-[#D29B5A] hover:text-[#171615] dark:bg-[#D29B5A] dark:text-[#171615] dark:hover:bg-white sm:inline-flex"
              >
                {isAr ? "تواصل معنا" : "Contact Us"}
              </Link>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label={menuOpen ? dict.nav.closeMenu : dict.nav.openMenu}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#171615] hover:bg-black/5 dark:text-[#FAF8F5] lg:hidden"
              >
                {menuOpen ? <CloseIcon className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {menuOpen && (
            <div className="mx-auto mt-2 max-w-[1320px] rounded-2xl border border-black/10 bg-[#FAF8F5]/95 p-4 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-[#171615]/95 lg:hidden">
              <nav className="flex flex-col gap-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`rounded-xl px-4 py-2.5 text-sm font-medium ${
                      isActive(link.href, link.exact)
                        ? "bg-[#171615] text-[#FAF8F5] dark:bg-[#D29B5A] dark:text-[#171615]"
                        : "text-[#171615]/80 hover:bg-black/5 dark:text-[#FAF8F5]/80"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href={user ? `/${lang}/dashboard` : `/${lang}/auth`}
                  className="mt-1 rounded-xl bg-[#D29B5A] px-4 py-2.5 text-center text-sm font-semibold text-[#171615]"
                >
                  {user ? (isAr ? "لوحة تحكمي" : "My Dashboard") : (isAr ? "تسجيل الدخول" : "Sign In")}
                </Link>
              </nav>
            </div>
          )}
        </header>

        <SearchModal lang={lang} articles={articles} open={searchOpen} onClose={() => setSearchOpen(false)} />
      </>
    );
  }

  // ==================== LAYOUT 2: CLASSIC BROADSHEET MASTHEAD ====================
  if (layoutMode === "magazine-broadsheet") {
    return (
      <>
        <header className="border-b border-[var(--border)] bg-[var(--surface)]">
          {/* Top Utility Strip */}
          <div className="border-b border-[var(--border)] px-4 py-2 sm:px-8">
            <div className="mx-auto flex max-w-6xl items-center justify-between text-[11px] text-[var(--text-muted)]">
              <span>{dict.home.editionLabel}</span>
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => setSearchOpen(true)} className="hover:text-[var(--text-primary)]">
                  {dict.nav.search}
                </button>
                <Link href={switchedHref} className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]">
                  {dict.nav.switchLang}
                </Link>
                <button type="button" onClick={toggleTheme} className="hover:text-[var(--text-primary)]">
                  {theme === "dark" ? dict.nav.lightMode : dict.nav.darkMode}
                </button>
                {user ? (
                  <Link href={`/${lang}/dashboard`} className="font-semibold text-[var(--accent)]">
                    {user.name[lang]}
                  </Link>
                ) : (
                  <Link href={`/${lang}/auth`} className="font-semibold text-[var(--accent)]">
                    {isAr ? "دخول الكتّاب" : "Sign In"}
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Centered Editorial Nameplate */}
          <div className="px-4 py-6 text-center sm:px-8">
            <Link href={`/${lang}`} className="inline-block">
              <span className="text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
                {settings.siteName[lang]}
              </span>
              <span className="mt-1 block text-xs tracking-widest text-[var(--text-muted)] uppercase">
                {settings.siteName[otherLang]} · {settings.siteTagline[lang]}
              </span>
            </Link>
          </div>

          {/* Horizontal Rule Nav */}
          <nav className="border-t border-[var(--border)] px-4 py-2.5 sm:px-8" aria-label="Main navigation">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2 sm:gap-6">
              {navLinks.map((link) => {
                const active = isActive(link.href, link.exact);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`border-b-2 px-2 py-1 text-xs font-semibold transition-colors sm:text-sm ${
                      active
                        ? "border-[var(--accent)] text-[var(--text-primary)]"
                        : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </nav>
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

  // ==================== LAYOUT 3: MINIMAL READING STREAM ====================
  if (layoutMode === "minimal-stream") {
    return (
      <>
        <header className="border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-sm">
          <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-4 px-5">
            <Link href={`/${lang}`} className="flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
              <span className="h-2.5 w-2.5 rounded-sm bg-[var(--accent)]" />
              <span>{settings.siteName[lang]}</span>
            </Link>

            <nav className="hidden items-center gap-5 sm:flex" aria-label="Main navigation">
              {navLinks.map((link) => {
                const active = isActive(link.href, link.exact);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`text-xs font-medium transition-colors ${
                      active
                        ? "font-semibold text-[var(--text-primary)] underline underline-offset-8 decoration-2 decoration-[var(--accent)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label={dict.nav.search}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <SearchIcon className="h-3.5 w-3.5" />
              </button>
              <Link
                href={switchedHref}
                className="flex h-8 items-center rounded-lg border border-[var(--border)] px-2.5 text-xs font-semibold text-[var(--text-primary)]"
              >
                {dict.nav.switchLang}
              </Link>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Theme"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-secondary)]"
              >
                {theme === "dark" ? <SunIcon className="h-3.5 w-3.5" /> : <MoonIcon className="h-3.5 w-3.5" />}
              </button>
              {user ? (
                <Link href={`/${lang}/dashboard`}>
                  <Avatar avatarUrl={user.avatarUrl} initials={user.initials} accent={user.accent} alt={user.name[lang]} className="h-8 w-8 text-[10px]" />
                </Link>
              ) : (
                <Link href={`/${lang}/auth`} className="rounded-lg bg-[var(--text-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--bg)]">
                  {isAr ? "دخول" : "Log in"}
                </Link>
              )}
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] sm:hidden"
              >
                {menuOpen ? <CloseIcon className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {menuOpen && (
            <div className="mx-auto max-w-3xl border-t border-[var(--border)] px-5 py-3 sm:hidden">
              <div className="flex flex-col gap-1">
                {navLinks.map((link) => (
                  <Link key={link.href} href={link.href} className="rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--surface)]">
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </header>

        <SearchModal lang={lang} articles={articles} open={searchOpen} onClose={() => setSearchOpen(false)} />
      </>
    );
  }

  // ==================== LAYOUT 4: BENTO MOSAIC BAR ====================
  if (layoutMode === "bento-mosaic") {
    return (
      <>
        <header className="px-3 pt-3 pb-2 sm:px-6">
          <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-sm">
            <Link href={`/${lang}`} className="flex items-center gap-2.5 text-[var(--text-primary)]">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent)] text-xs font-bold text-white">
                {settings.siteName[lang].slice(0, 1)}
              </span>
              <span className="text-base font-bold">{settings.siteName[lang]}</span>
            </Link>

            <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
              {navLinks.map((link) => {
                const active = isActive(link.href, link.exact);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-[var(--accent)] text-white"
                        : "text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label={dict.nav.search}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <SearchIcon className="h-4 w-4" />
              </button>
              <Link
                href={switchedHref}
                className="flex h-9 items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-semibold"
              >
                <GlobeIcon className="h-3.5 w-3.5" />
                <span>{dict.nav.switchLang}</span>
              </Link>
              <button
                type="button"
                onClick={toggleTheme}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)]"
              >
                {theme === "dark" ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
              </button>
              {user ? (
                <Link href={`/${lang}/dashboard`} className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-semibold">
                  <Avatar avatarUrl={user.avatarUrl} initials={user.initials} accent={user.accent} alt={user.name[lang]} className="h-6 w-6 text-[10px]" />
                  <span className="hidden sm:inline">{isAr ? "لوحتي" : "Space"}</span>
                </Link>
              ) : (
                <Link href={`/${lang}/auth`} className="rounded-xl bg-[var(--text-primary)] px-4 py-2 text-xs font-semibold text-[var(--bg)]">
                  {isAr ? "دخول" : "Log in"}
                </Link>
              )}
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] lg:hidden"
              >
                {menuOpen ? <CloseIcon className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {menuOpen && (
            <div className="mx-auto mt-2 max-w-[1280px] rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 lg:hidden">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href} className="block rounded-xl px-4 py-2 text-sm hover:bg-[var(--surface-elevated)]">
                  {link.label}
                </Link>
              ))}
            </div>
          )}
        </header>

        <SearchModal lang={lang} articles={articles} open={searchOpen} onClose={() => setSearchOpen(false)} />
      </>
    );
  }

  // ==================== LAYOUT 1 (DEFAULT): FLOATING GLASS CAPSULE ====================
  return (
    <>
      <header className="sticky top-0 z-40 px-3 pt-3 pb-2 sm:px-6">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3">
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
