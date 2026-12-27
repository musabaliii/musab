import type { Metadata } from "next";
import { IBM_Plex_Sans, IBM_Plex_Sans_Arabic } from "next/font/google";
import type { ReactNode } from "react";
import "../globals.css";
import "./gablewick.css";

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

export const metadata: Metadata = {
  title: "Gablewick — AI Real Estate Dashboard",
  description:
    "The AI workspace for real estate agents. Price it right. Sell it sooner.",
};

export default function GablewickLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${ibmPlexSans.variable} ${ibmPlexArabic.variable}`}
      suppressHydrationWarning
    >
      <body className="gw-body min-h-screen antialiased">{children}</body>
    </html>
  );
}
