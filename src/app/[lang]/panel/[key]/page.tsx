import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ADMIN_SECRET_PATH } from "@/lib/auth";
import { safeEqualStrings } from "@/lib/security";
import { isValidLang, type Lang } from "@/lib/i18n";
import { AdminDashboard } from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Console",
  robots: { index: false, follow: false },
};

export default async function SecretAdminPanelPage({
  params,
}: {
  params: Promise<{ lang: string; key: string }>;
}) {
  const { lang: rawLang, key } = await params;
  if (
    !isValidLang(rawLang) ||
    !ADMIN_SECRET_PATH ||
    !safeEqualStrings(key, ADMIN_SECRET_PATH)
  ) {
    notFound();
  }
  const lang: Lang = rawLang;

  return <AdminDashboard lang={lang} secretKey={key} />;
}
