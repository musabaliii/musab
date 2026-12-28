import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IBM_Plex_Sans, IBM_Plex_Sans_Arabic } from "next/font/google";
import type { CSSProperties, ReactNode } from "react";
import { getDir, isValidLang, type Lang } from "@/lib/i18n";
import { getCurrentUser } from "@/lib/auth";
import { getPublishedArticles, getSiteSettings } from "@/lib/serverStore";
import { getFontScaleValue, getRadiusValue } from "@/lib/types";
import { ThemeProvider } from "@/components/ThemeProvider";
import { BookmarksProvider } from "@/components/BookmarksProvider";
import { AuthProvider } from "@/components/AuthProvider";
import { SiteSettingsProvider } from "@/components/SiteSettingsProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { ArticlesTicker } from "@/components/ArticlesTicker";
import { SiteFooter } from "@/components/SiteFooter";
import { ClientGuard } from "@/components/ClientGuard";
import "../globals.css";

export const dynamic = "force-dynamic";

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-sans",
  display: "swap",
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-arabic",
  display: "swap",
});

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('midar-theme');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: rawLang } = await params;
  const lang: Lang = isValidLang(rawLang) ? rawLang : "ar";
  const settings = getSiteSettings();
  return {
    title: {
      default: `${settings.siteName[lang]} — ${settings.siteTagline[lang]}`,
      template: `%s | ${settings.siteName[lang]}`,
    },
    description: settings.siteTagline[lang],
  };
}

export default async function LangLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  if (!isValidLang(rawLang)) {
    notFound();
  }
  const lang: Lang = rawLang;
  const dir = getDir(lang);

  const [initialUser] = await Promise.all([getCurrentUser()]);
  const settings = getSiteSettings();
  const publishedArticles = getPublishedArticles();

  const htmlStyle = {
    "--accent-light": settings.accentLight,
    "--accent-dark": settings.accentDark,
    "--secondary-light": settings.secondaryLight,
    "--secondary-dark": settings.secondaryDark,
    "--card-radius": getRadiusValue(settings.radiusPreset),
    "--base-font-size": getFontScaleValue(settings.fontScale),
  } as CSSProperties;

  return (
    <html
      lang={lang}
      dir={dir}
      data-layout={settings.layoutMode ?? "glass-showcase"}
      data-style={settings.siteStyle ?? "porcelain"}
      style={htmlStyle}
      className={`${ibmPlexSans.variable} ${ibmPlexArabic.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-screen flex-col overflow-x-hidden bg-[var(--bg)] text-[var(--text-primary)]">
        <ClientGuard />
        <ThemeProvider>
          <AuthProvider initialUser={initialUser}>
            <SiteSettingsProvider initialSettings={settings}>
              <BookmarksProvider>
                <SiteHeader lang={lang} articles={publishedArticles} />
                <ArticlesTicker lang={lang} articles={publishedArticles} />
                <main className="flex-1">{children}</main>
                <SiteFooter lang={lang} />
              </BookmarksProvider>
            </SiteSettingsProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
