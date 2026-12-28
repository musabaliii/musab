"use client";

import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDate, getCategoryLabel, type Lang } from "@/lib/i18n";
import {
  LAYOUT_MODES,
  SITE_STYLES,
  THEME_PRESETS,
  type ContactMessage,
  type FontScalePreset,
  type LayoutMode,
  type PublicUser,
  type RadiusPreset,
  type SiteSettings,
  type SiteStyleId,
  type StoredArticle,
  type TickerSpeed,
} from "@/lib/types";
import { useAuth } from "@/components/AuthProvider";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { Avatar } from "@/components/Avatar";
import {
  CheckIcon,
  EyeIcon,
  LogoutIcon,
  MailIcon,
  PaletteIcon,
  PenIcon,
  PlusIcon,
  ShieldIcon,
  StarIcon,
  TrashIcon,
  UserIcon,
} from "@/components/Icons";

type AdminTab = "overview" | "articles" | "styles" | "messages" | "users" | "security";

interface AdminUserRow extends PublicUser {
  articleCount: number;
}

interface SecurityStatus {
  encryptedAtRest: boolean;
  algorithm: string;
  file: string;
  plaintextRemoved: boolean;
}

export function AdminDashboard({
  lang,
  secretKey,
}: {
  lang: Lang;
  secretKey?: string;
}) {
  const isAr = lang === "ar";
  const router = useRouter();
  const { user, setUser, logout } = useAuth();
  const { settings, applySettings } = useSiteSettings();

  const [tab, setTab] = useState<AdminTab>("overview");
  const [articles, setArticles] = useState<StoredArticle[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [securityInfo, setSecurityInfo] = useState<SecurityStatus | null>(null);
  const [draftSettings, setDraftSettings] = useState<SiteSettings>(settings);
  const [savingStyles, setSavingStyles] = useState(false);
  const [stylesSaved, setStylesSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  // Admin own credentials & photo
  const [adminUsername, setAdminUsername] = useState(user?.username ?? "");
  const [adminCurrentPw, setAdminCurrentPw] = useState("");
  const [adminNewPw, setAdminNewPw] = useState("");
  const [adminAvatar, setAdminAvatar] = useState(user?.avatarUrl ?? "");
  const [secNotice, setSecNotice] = useState("");
  const [secError, setSecError] = useState("");

  // Edit member modal state
  const [editingUser, setEditingUser] = useState<AdminUserRow | null>(null);
  const [editUsername, setEditUsername] = useState("");
  const [editPassword, setEditPassword] = useState("");

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [artRes, msgRes, usrRes, setRes] = await Promise.all([
        fetch("/api/articles?all=1", { cache: "no-store" }),
        fetch("/api/messages", { cache: "no-store" }),
        fetch("/api/admin/users", { cache: "no-store" }),
        fetch("/api/settings", { cache: "no-store" }),
      ]);
      if (artRes.ok) {
        const d = (await artRes.json()) as { articles: StoredArticle[] };
        setArticles(d.articles);
      }
      if (msgRes.ok) {
        const d = (await msgRes.json()) as { messages: ContactMessage[] };
        setMessages(d.messages);
      }
      if (usrRes.ok) {
        const d = (await usrRes.json()) as {
          users: AdminUserRow[];
          security?: SecurityStatus;
        };
        setUsers(d.users);
        if (d.security) setSecurityInfo(d.security);
      }
      if (setRes.ok) {
        const d = (await setRes.json()) as { settings: SiteSettings };
        setDraftSettings(d.settings);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "admin") {
      setAdminUsername(user.username);
      setAdminAvatar(user.avatarUrl ?? "");
      loadAll();
    }
  }, [user, loadAll]);

  if (!user || user.role !== "admin") {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center sm:px-8">
        <div className="md-shell rounded-[28px] p-10">
          <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent)]/12 text-[var(--accent)]">
            <ShieldIcon className="h-6 w-6" />
          </span>
          <h1 className="text-xl font-semibold text-[var(--text-primary)]">
            {isAr ? "منطقة محمية — يتطلب صلاحية الإدارة" : "Protected Console"}
          </h1>
          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            {isAr
              ? "يرجى تسجيل الدخول بحساب الإدارة للوصول إلى هذه اللوحة."
              : "Please sign in with an administrator account."}
          </p>
          <div className="mt-6">
            <Link
              href={`/${lang}/auth?next=/${lang}/panel/${secretKey ?? ""}`}
              className="inline-flex h-10 items-center rounded-full bg-[var(--text-primary)] px-6 text-xs font-semibold text-[var(--bg)]"
            >
              {isAr ? "تسجيل الدخول" : "Sign In"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const unreadMessages = messages.filter((m) => !m.read).length;
  const publishedCount = articles.filter((a) => a.status === "published").length;
  const draftCount = articles.filter((a) => a.status === "draft").length;
  const totalReads = articles.reduce((sum, a) => sum + (a.views || 0), 0);

  const handleAdminAvatarFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/") || file.size > 1_500_000) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setAdminAvatar(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const saveAdminSecurity = async (e: FormEvent) => {
    e.preventDefault();
    setSecNotice("");
    setSecError("");
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: adminUsername,
        avatarUrl: adminAvatar,
        ...(adminNewPw
          ? { currentPassword: adminCurrentPw, newPassword: adminNewPw }
          : {}),
      }),
    });
    const data = (await res.json()) as { user?: PublicUser; error?: string };
    if (!res.ok || !data.user) {
      setSecError(
        data.error === "wrong_current_password"
          ? isAr
            ? "كلمة المرور الحالية غير صحيحة."
            : "Current password is wrong."
          : isAr
            ? "تعذّر التحديث، تأكد من اسم المستخدم وكلمة المرور."
            : "Failed to update credentials."
      );
      return;
    }
    setUser(data.user);
    setAdminCurrentPw("");
    setAdminNewPw("");
    setSecNotice(isAr ? "تم تحديث حساب الإدارة وصورتك بنجاح." : "Admin account updated.");
    loadAll();
    router.refresh();
  };

  const saveMemberCredentials = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingUser.id,
        username: editUsername,
        ...(editPassword ? { newPassword: editPassword } : {}),
      }),
    });
    if (res.ok) {
      setEditingUser(null);
      setEditPassword("");
      loadAll();
    }
  };

  const toggleArticleStatus = async (article: StoredArticle) => {
    const nextStatus = article.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/articles/${encodeURIComponent(article.slug)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setArticles((prev) =>
        prev.map((a) => (a.slug === article.slug ? { ...a, status: nextStatus } : a))
      );
      router.refresh();
    }
  };

  const setFeaturedArticle = async (article: StoredArticle) => {
    const res = await fetch(`/api/articles/${encodeURIComponent(article.slug)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: true }),
    });
    if (res.ok) {
      setArticles((prev) =>
        prev.map((a) => ({ ...a, featured: a.slug === article.slug }))
      );
      router.refresh();
    }
  };

  const deleteArticle = async (slug: string) => {
    const res = await fetch(`/api/articles/${encodeURIComponent(slug)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setArticles((prev) => prev.filter((a) => a.slug !== slug));
      router.refresh();
    }
  };

  const applyLayoutMode = (mode: LayoutMode) => {
    const opt = LAYOUT_MODES.find((l) => l.id === mode);
    const st = opt ? SITE_STYLES.find((s) => s.id === opt.suggestedStyle) : null;
    const next: SiteSettings = {
      ...draftSettings,
      layoutMode: mode,
      ...(st
        ? {
            siteStyle: st.id,
            accentLight: st.accentLight,
            accentDark: st.accentDark,
            secondaryLight: st.secondaryLight,
            secondaryDark: st.secondaryDark,
            radiusPreset: st.radiusPreset,
          }
        : {}),
    };
    setDraftSettings(next);
    applySettings(next);
    setStylesSaved(false);
  };

  const applySiteStyle = (styleId: SiteStyleId) => {
    const st = SITE_STYLES.find((s) => s.id === styleId);
    if (!st) return;
    const next: SiteSettings = {
      ...draftSettings,
      siteStyle: st.id,
      accentLight: st.accentLight,
      accentDark: st.accentDark,
      secondaryLight: st.secondaryLight,
      secondaryDark: st.secondaryDark,
      radiusPreset: st.radiusPreset,
    };
    setDraftSettings(next);
    applySettings(next);
    setStylesSaved(false);
  };

  const applyPreset = (presetId: SiteSettings["themePreset"]) => {
    const preset = THEME_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const next: SiteSettings = {
      ...draftSettings,
      themePreset: preset.id,
      accentLight: preset.accentLight,
      accentDark: preset.accentDark,
      secondaryLight: preset.secondaryLight,
      secondaryDark: preset.secondaryDark,
    };
    setDraftSettings(next);
    applySettings(next);
    setStylesSaved(false);
  };

  const updateDraft = <K extends keyof SiteSettings>(
    key: K,
    value: SiteSettings[K]
  ) => {
    const next = { ...draftSettings, [key]: value };
    setDraftSettings(next);
    applySettings(next);
    setStylesSaved(false);
  };

  const saveStyles = async () => {
    setSavingStyles(true);
    setStylesSaved(false);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draftSettings),
      });
      if (res.ok) {
        const d = (await res.json()) as { settings: SiteSettings };
        setDraftSettings(d.settings);
        applySettings(d.settings);
        setStylesSaved(true);
        router.refresh();
      }
    } finally {
      setSavingStyles(false);
    }
  };

  const toggleMessageRead = async (msg: ContactMessage) => {
    const res = await fetch("/api/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: msg.id, read: !msg.read }),
    });
    if (res.ok) {
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, read: !m.read } : m))
      );
    }
  };

  const deleteMessage = async (id: string) => {
    const res = await fetch(`/api/messages?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
    }
  };

  const toggleUserRole = async (row: AdminUserRow) => {
    if (row.id === user.id) return;
    const nextRole = row.role === "admin" ? "author" : "admin";
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: row.id, role: nextRole }),
    });
    if (res.ok) {
      setUsers((prev) =>
        prev.map((u) => (u.id === row.id ? { ...u, role: nextRole } : u))
      );
    }
  };

  const deleteUser = async (id: string) => {
    if (id === user.id) return;
    const res = await fetch(`/api/admin/users?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setUsers((prev) => prev.filter((u) => u.id !== id));
    }
  };

  const navTabs: Array<{
    id: AdminTab;
    label: string;
    badge?: number;
    icon: React.ReactNode;
  }> = [
    { id: "overview", label: isAr ? "نظرة عامة" : "Overview", icon: <ShieldIcon className="h-4 w-4" /> },
    { id: "articles", label: isAr ? "المقالات" : "Articles", badge: articles.length, icon: <PenIcon className="h-4 w-4" /> },
    { id: "styles", label: isAr ? "الستايلات والتواصل" : "Styles & Contact", icon: <PaletteIcon className="h-4 w-4" /> },
    { id: "messages", label: isAr ? "الرسائل" : "Inbox", badge: unreadMessages || undefined, icon: <MailIcon className="h-4 w-4" /> },
    { id: "users", label: isAr ? "الأعضاء" : "Members", badge: users.length, icon: <UserIcon className="h-4 w-4" /> },
    { id: "security", label: isAr ? "الأمان وحسابي" : "Security", icon: <ShieldIcon className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-[1280px] px-3 py-8 sm:px-6 sm:py-12">
      <div className="md-shell rounded-[28px] p-6 sm:rounded-[34px] sm:p-9">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-center">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
              <ShieldIcon className="h-3.5 w-3.5" />
              <span>{isAr ? "لوحة الإدارة المشفّرة والمخفية" : "Encrypted Hidden Admin Console"}</span>
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
              {settings.siteName[lang]} — {isAr ? "الإدارة العامة" : "Administration"}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/${lang}/write`}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--accent)] px-5 text-xs font-semibold text-white hover:opacity-90"
            >
              <PlusIcon className="h-4 w-4" />
              <span>{isAr ? "مقالة جديدة" : "New Essay"}</span>
            </Link>
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.push(`/${lang}`);
                router.refresh();
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-xs font-medium text-[var(--text-secondary)] hover:text-red-600"
            >
              <LogoutIcon className="h-3.5 w-3.5" />
              <span>{isAr ? "خروج" : "Sign out"}</span>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {navTabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                  active
                    ? "bg-[var(--text-primary)] text-[var(--bg)] shadow-sm"
                    : "bg-[var(--surface)] text-[var(--text-secondary)] ring-1 ring-[var(--border)]"
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
                {typeof t.badge === "number" && (
                  <span className="rounded-full bg-[var(--accent)]/15 px-1.5 py-0.5 text-[10px]">
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {loading ? (
          <p className="py-16 text-center text-sm text-[var(--text-muted)]">
            {isAr ? "جارٍ فك التشفير والتحميل..." : "Decrypting and loading..."}
          </p>
        ) : tab === "overview" ? (
          <div className="mt-8 space-y-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { label: isAr ? "المقالات" : "Essays", value: articles.length },
                { label: isAr ? "منشورة" : "Published", value: publishedCount },
                { label: isAr ? "مسودات" : "Drafts", value: draftCount },
                { label: isAr ? "الأعضاء" : "Members", value: users.length },
                { label: isAr ? "رسائل جديدة" : "Unread", value: unreadMessages },
                { label: isAr ? "القراءات" : "Reads", value: totalReads },
              ].map((s) => (
                <div key={s.label} className="themed-card bg-[var(--surface)] p-5">
                  <p className="text-2xl font-semibold text-[var(--text-primary)]">{s.value}</p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">{s.label}</p>
                </div>
              ))}
            </div>

            {securityInfo && (
              <div className="themed-card flex flex-wrap items-center justify-between gap-3 bg-[var(--surface)] p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent)]/12 text-[var(--accent)]">
                    <ShieldIcon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {isAr ? "حالة التشفير: نشط ومحمّي" : "Encryption Status: Active"}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]" dir="ltr">
                      {securityInfo.algorithm} · {securityInfo.file}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[var(--accent)]/12 px-3 py-1 text-xs font-semibold text-[var(--accent)]">
                  {securityInfo.encryptedAtRest ? "✓ AES-256-GCM" : "Pending"}
                </span>
              </div>
            )}
          </div>
        ) : tab === "articles" ? (
          <div className="mt-8 space-y-3">
            {articles.map((article) => (
              <div key={article.slug} className="themed-card flex flex-col gap-4 bg-[var(--surface)] p-4 sm:flex-row sm:items-center">
                <img src={article.coverImage} alt={article.coverAlt[lang]} className="h-16 w-full shrink-0 rounded-xl object-cover sm:w-28" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${article.status === "published" ? "bg-[var(--accent)]/12 text-[var(--accent)]" : "bg-amber-500/15 text-amber-700"}`}>
                      {article.status === "published" ? (isAr ? "منشور" : "Published") : isAr ? "مسودة" : "Draft"}
                    </span>
                    <span className="text-[var(--text-muted)]">{getCategoryLabel(article.category, lang)} · {formatDate(article.publishedAt, lang)}</span>
                  </div>
                  <p className="mt-1 truncate text-sm font-semibold text-[var(--text-primary)]">{article.title[lang]}</p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button type="button" onClick={() => setFeaturedArticle(article)} className={`flex h-9 w-9 items-center justify-center rounded-full border ${article.featured ? "border-[var(--accent)] text-[var(--accent)]" : "border-[var(--border)] text-[var(--text-muted)]"}`}>
                    <StarIcon className="h-4 w-4" filled={Boolean(article.featured)} />
                  </button>
                  <button type="button" onClick={() => toggleArticleStatus(article)} className="h-9 rounded-full border border-[var(--border)] px-3 text-xs font-medium">
                    {article.status === "published" ? (isAr ? "تعطيل" : "Unpublish") : isAr ? "نشر" : "Publish"}
                  </button>
                  <Link href={`/${lang}/write?edit=${article.slug}`} className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)]">
                    <PenIcon className="h-3.5 w-3.5" />
                  </Link>
                  {article.status === "published" && (
                    <Link href={`/${lang}/articles/${article.slug}`} className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)]">
                      <EyeIcon className="h-4 w-4" />
                    </Link>
                  )}
                  <button type="button" onClick={() => deleteArticle(article.slug)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-muted)] hover:text-red-600">
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : tab === "styles" ? (
          <div className="themed-card mt-8 space-y-7 bg-[var(--surface)] p-6 sm:p-8">
            {/* 1. Radical Full-Site Architecture Switcher */}
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                {isAr ? "تصميم وهيكل الموقع الكامل (تغيير جذري)" : "Full Site Layout Architecture"}
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {isAr
                  ? "يغيّر الترويسة، الصفحة الرئيسية، طريقة عرض المقالات، والهوية البصرية بالكامل. اضغط للمعاينة الفورية ثم احفظ لتثبيته."
                  : "Radically changes the header, homepage hero, and article structure. Click to preview live, then save."}
              </p>

              <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                {LAYOUT_MODES.map((lay) => {
                  const active = (draftSettings.layoutMode ?? "glass-showcase") === lay.id;
                  return (
                    <button
                      key={lay.id}
                      type="button"
                      onClick={() => applyLayoutMode(lay.id)}
                      className={`flex flex-col rounded-2xl border p-4 text-start transition-all ${
                        active
                          ? "border-[var(--accent)] bg-[var(--accent)]/8 ring-2 ring-[var(--accent)]/30"
                          : "border-[var(--border)] bg-[var(--bg)] hover:border-[var(--text-muted)]"
                      }`}
                    >
                      {/* Miniature Wireframe Diagram */}
                      <div className="mb-3 h-20 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2">
                        {lay.id === "glass-showcase" && (
                          <div className="flex h-full flex-col gap-1.5">
                            <div className="mx-auto h-2 w-2/3 rounded-full bg-[var(--text-primary)]/80" />
                            <div className="grid flex-1 grid-cols-3 gap-1.5">
                              <div className="col-span-2 rounded-lg bg-[var(--accent)]/20" />
                              <div className="rounded-lg bg-[var(--surface-elevated)]" />
                            </div>
                          </div>
                        )}
                        {lay.id === "magazine-broadsheet" && (
                          <div className="flex h-full flex-col gap-1.5">
                            <div className="mx-auto h-2.5 w-1/2 border-b border-[var(--text-primary)] bg-[var(--text-primary)]/70" />
                            <div className="grid flex-1 grid-cols-3 divide-x divide-[var(--border)]">
                              <div className="col-span-2 bg-[var(--accent)]/15" />
                              <div className="space-y-1 ps-1">
                                <div className="h-2 bg-[var(--text-muted)]/30" />
                                <div className="h-2 bg-[var(--text-muted)]/30" />
                              </div>
                            </div>
                          </div>
                        )}
                        {lay.id === "minimal-stream" && (
                          <div className="mx-auto flex h-full w-2/3 flex-col gap-1.5">
                            <div className="h-1.5 w-1/2 bg-[var(--text-primary)]/70" />
                            <div className="h-3 border-b border-[var(--border)] bg-[var(--accent)]/15" />
                            <div className="h-3 border-b border-[var(--border)] bg-[var(--surface-elevated)]" />
                            <div className="h-3 bg-[var(--surface-elevated)]" />
                          </div>
                        )}
                        {lay.id === "bento-mosaic" && (
                          <div className="grid h-full grid-cols-3 grid-rows-2 gap-1">
                            <div className="col-span-2 row-span-2 rounded-md bg-[var(--accent)]/25" />
                            <div className="rounded-md bg-[var(--text-primary)]/20" />
                            <div className="rounded-md bg-[var(--surface-elevated)]" />
                          </div>
                        )}
                        {lay.id === "residia-architectural" && (
                          <div className="flex h-full flex-col gap-1">
                            <div className="relative flex-1 rounded-md bg-[#171615] p-1">
                              <div className="h-1.5 w-1/2 rounded-sm bg-[#FAF8F5]/80" />
                              <div className="mt-auto flex gap-1 pt-3">
                                <div className="h-1 flex-1 bg-[#D29B5A]" />
                                <div className="h-1 flex-1 bg-white/30" />
                                <div className="h-1 flex-1 bg-white/30" />
                              </div>
                            </div>
                            <div className="grid h-5 grid-cols-2 gap-1">
                              <div className="rounded-sm bg-[#FAF8F5] border border-black/10 p-0.5">
                                <div className="mt-auto h-1.5 w-full rounded-sm bg-[#D29B5A]/50" />
                              </div>
                              <div className="rounded-sm bg-[#171615]" />
                            </div>
                          </div>
                        )}
                        {lay.id === "cartivelle-gallery" && (
                          <div className="flex h-full flex-col gap-1 bg-white p-0.5">
                            <div className="h-1.5 w-full rounded-sm bg-[#173FD6]" />
                            <div className="grid h-6 grid-cols-2 gap-0.5">
                              <div className="bg-[#222321]/75" />
                              <div className="bg-[#3F4042]/75" />
                            </div>
                            <div className="flex justify-center gap-1 py-0.5">
                              <div className="h-2.5 w-2.5 rounded-full bg-[#F6F6F6] border border-black/10" />
                              <div className="h-2.5 w-2.5 rounded-full bg-[#F6F6F6] border border-black/10" />
                              <div className="h-2.5 w-2.5 rounded-full bg-[#F6F6F6] border border-black/10" />
                              <div className="h-2.5 w-2.5 rounded-full bg-[#F6F6F6] border border-black/10" />
                            </div>
                            <div className="grid flex-1 grid-cols-4 gap-0.5">
                              <div className="rounded-sm bg-[#F6F6F6]" />
                              <div className="rounded-sm bg-[#F6F6F6]" />
                              <div className="rounded-sm bg-[#F6F6F6]" />
                              <div className="rounded-sm bg-[#F6F6F6]" />
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[var(--text-primary)]">
                          {lay.name[lang]}
                        </span>
                        {active && (
                          <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-semibold text-white">
                            {isAr ? "نشط" : "Active"}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                        {lay.description[lang]}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[var(--border)] pt-6">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                {isAr ? "ستايلات الألوان والخلفيات" : "Color & Background Moods"}
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {isAr
                  ? "اضغط على أي ستايل لتغيير خلفية الموقع وبطاقاته وألوانه فورًا، ثم اضغط حفظ وتشفير لتثبيته لجميع الزوار."
                  : "Click any style to transform the background, cards, and palette live, then save to persist for all visitors."}
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {SITE_STYLES.map((st) => {
                  const active = (draftSettings.siteStyle ?? "porcelain") === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => applySiteStyle(st.id)}
                      className={`group rounded-2xl border p-4 text-start transition-all ${
                        active
                          ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/30"
                          : "border-[var(--border)] hover:border-[var(--text-muted)]"
                      }`}
                    >
                      <div
                        className="flex h-16 items-center justify-between rounded-xl border border-black/10 p-3"
                        style={{ backgroundColor: st.previewBg }}
                      >
                        <div
                          className="h-9 w-2/3 rounded-lg border border-black/5 p-2 shadow-sm"
                          style={{ backgroundColor: st.previewSurface }}
                        >
                          <div
                            className="h-2 w-10 rounded-full"
                            style={{ backgroundColor: st.previewAccent }}
                          />
                        </div>
                        <span
                          className="h-6 w-6 rounded-full shadow-sm"
                          style={{ backgroundColor: st.previewAccent }}
                        />
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[var(--text-primary)]">
                          {st.name[lang]}
                        </span>
                        {active && (
                          <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-semibold text-white">
                            {isAr ? "مفعّل" : "Active"}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        {st.description[lang]}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[var(--border)] pt-6">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                {isAr ? "أو تخصيص ألوان التمييز فقط" : "Or Customize Accent Colors"}
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
                {THEME_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.id)}
                    className={`rounded-2xl border p-3 text-center ${
                      draftSettings.themePreset === preset.id
                        ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/25"
                        : "border-[var(--border)]"
                    }`}
                  >
                    <span className="mx-auto block h-7 w-7 rounded-full" style={{ background: preset.swatch }} />
                    <span className="mt-2 block text-xs font-medium">{preset.name[lang]}</span>
                  </button>
                ))}
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-4">
                <label className="block text-xs text-[var(--text-secondary)]">
                  <span className="mb-1 block">{isAr ? "التمييز (فاتح)" : "Accent Light"}</span>
                  <input
                    type="color"
                    value={draftSettings.accentLight}
                    onChange={(e) => updateDraft("accentLight", e.target.value)}
                    className="h-9 w-full cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1"
                  />
                </label>
                <label className="block text-xs text-[var(--text-secondary)]">
                  <span className="mb-1 block">{isAr ? "التمييز (داكن)" : "Accent Dark"}</span>
                  <input
                    type="color"
                    value={draftSettings.accentDark}
                    onChange={(e) => updateDraft("accentDark", e.target.value)}
                    className="h-9 w-full cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1"
                  />
                </label>
                <label className="block text-xs text-[var(--text-secondary)]">
                  <span className="mb-1 block">{isAr ? "الثانوي (فاتح)" : "Secondary Light"}</span>
                  <input
                    type="color"
                    value={draftSettings.secondaryLight}
                    onChange={(e) => updateDraft("secondaryLight", e.target.value)}
                    className="h-9 w-full cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1"
                  />
                </label>
                <label className="block text-xs text-[var(--text-secondary)]">
                  <span className="mb-1 block">{isAr ? "الثانوي (داكن)" : "Secondary Dark"}</span>
                  <input
                    type="color"
                    value={draftSettings.secondaryDark}
                    onChange={(e) => updateDraft("secondaryDark", e.target.value)}
                    className="h-9 w-full cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1"
                  />
                </label>
              </div>
            </div>

            <div className="grid gap-4 border-t border-[var(--border)] pt-6 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? "اسم صاحب الموقع (اتصل بنا)" : "Owner Name"}
                </label>
                <input
                  type="text"
                  value={draftSettings.contactOwnerName.ar}
                  onChange={(e) =>
                    updateDraft("contactOwnerName", {
                      ...draftSettings.contactOwnerName,
                      ar: e.target.value,
                    })
                  }
                  className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? "رقم الهاتف / واتساب" : "Phone / WhatsApp"}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={draftSettings.contactPhone}
                  onChange={(e) => updateDraft("contactPhone", e.target.value)}
                  className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? "البريد الإلكتروني" : "Email"}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={draftSettings.contactEmail}
                  onChange={(e) => updateDraft("contactEmail", e.target.value)}
                  className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 border-t border-[var(--border)] pt-6 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? "استدارة البطاقات" : "Card Radius"}
                </label>
                <select
                  value={draftSettings.radiusPreset}
                  onChange={(e) => updateDraft("radiusPreset", e.target.value as RadiusPreset)}
                  className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm"
                >
                  <option value="sharp">{isAr ? "حاد" : "Sharp"}</option>
                  <option value="rounded">{isAr ? "متوازن" : "Rounded"}</option>
                  <option value="soft">{isAr ? "ناعم" : "Soft"}</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? "حجم الخط" : "Font Scale"}
                </label>
                <select
                  value={draftSettings.fontScale}
                  onChange={(e) => updateDraft("fontScale", e.target.value as FontScalePreset)}
                  className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm"
                >
                  <option value="compact">{isAr ? "مدمج" : "Compact"}</option>
                  <option value="comfortable">{isAr ? "مريح" : "Comfortable"}</option>
                  <option value="spacious">{isAr ? "كبير" : "Spacious"}</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? "سرعة شريط المقالات" : "Ticker Speed"}
                </label>
                <select
                  value={draftSettings.tickerSpeed}
                  onChange={(e) => updateDraft("tickerSpeed", e.target.value as TickerSpeed)}
                  className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm"
                >
                  <option value="slow">{isAr ? "بطيء" : "Slow"}</option>
                  <option value="normal">{isAr ? "متوسط" : "Normal"}</option>
                  <option value="fast">{isAr ? "سريع" : "Fast"}</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 border-t border-[var(--border)] pt-5">
              <button
                type="button"
                disabled={savingStyles}
                onClick={saveStyles}
                className="h-11 rounded-full bg-[var(--accent)] px-7 text-sm font-semibold text-white hover:opacity-90"
              >
                {savingStyles ? (isAr ? "جارٍ الحفظ..." : "Saving...") : isAr ? "حفظ وتشفير الإعدادات" : "Save Settings"}
              </button>
              {stylesSaved && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                  <CheckIcon className="h-4 w-4" />
                  {isAr ? "تم الحفظ!" : "Saved!"}
                </span>
              )}
            </div>
          </div>
        ) : tab === "messages" ? (
          <div className="mt-8 space-y-3">
            {messages.length === 0 ? (
              <p className="py-12 text-center text-sm text-[var(--text-muted)]">
                {isAr ? "لا توجد رسائل." : "No messages."}
              </p>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className="themed-card bg-[var(--surface)] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{msg.name} <span className="text-xs text-[var(--text-muted)]" dir="ltr">({msg.email})</span></p>
                      <p className="text-xs font-medium text-[var(--accent)]">{msg.subject}</p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => toggleMessageRead(msg)} className="rounded-full border border-[var(--border)] px-3 py-1 text-xs">
                        {msg.read ? (isAr ? "غير مقروء" : "Unread") : isAr ? "مقروء" : "Read"}
                      </button>
                      <button type="button" onClick={() => deleteMessage(msg.id)} className="text-[var(--text-muted)] hover:text-red-600">
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-[var(--text-secondary)]">{msg.message}</p>
                </div>
              ))
            )}
          </div>
        ) : tab === "users" ? (
          <div className="mt-8 space-y-5">
            {editingUser && (
              <form onSubmit={saveMemberCredentials} className="themed-card space-y-3 border border-[var(--accent)]/40 bg-[var(--surface)] p-5">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {isAr ? `تعديل بيانات الدخول لـ ${editingUser.name.ar}` : `Edit credentials for ${editingUser.name.en}`}
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    dir="ltr"
                    value={editUsername}
                    onChange={(e) => setEditUsername(e.target.value)}
                    placeholder="username"
                    className="h-10 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm"
                  />
                  <input
                    type="password"
                    dir="ltr"
                    value={editPassword}
                    onChange={(e) => setEditPassword(e.target.value)}
                    placeholder={isAr ? "كلمة مرور جديدة (اختياري)" : "New password (optional)"}
                    className="h-10 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="rounded-full bg-[var(--accent)] px-5 py-1.5 text-xs font-semibold text-white">
                    {isAr ? "حفظ" : "Save"}
                  </button>
                  <button type="button" onClick={() => setEditingUser(null)} className="rounded-full border border-[var(--border)] px-4 py-1.5 text-xs">
                    {isAr ? "إلغاء" : "Cancel"}
                  </button>
                </div>
              </form>
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {users.map((row) => (
                <div key={row.id} className="themed-card flex flex-col justify-between bg-[var(--surface)] p-5">
                  <div className="flex items-start gap-3">
                    <Avatar avatarUrl={row.avatarUrl} initials={row.initials} accent={row.accent} alt={row.name[lang]} className="h-12 w-12 text-xs" />
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold">{row.name[lang]}</h3>
                      <p className="truncate text-xs text-[var(--accent)]" dir="ltr">@{row.username}</p>
                      <p className="truncate text-[11px] text-[var(--text-muted)]" dir="ltr">{row.email}</p>
                      <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                        {row.role === "admin" ? (isAr ? "مدير" : "Admin") : isAr ? "كاتب" : "Member"} · {row.articleCount} {isAr ? "مقال" : "essays"}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingUser(row);
                        setEditUsername(row.username);
                        setEditPassword("");
                      }}
                      className="font-semibold text-[var(--accent)] hover:underline"
                    >
                      {isAr ? "تغيير الاسم/المرور" : "Edit login"}
                    </button>
                    {row.id !== user.id && (
                      <div className="flex gap-3">
                        <button type="button" onClick={() => toggleUserRole(row)} className="text-[var(--text-secondary)] hover:underline">
                          {row.role === "admin" ? (isAr ? "كاتب" : "Member") : isAr ? "ترقية" : "Admin"}
                        </button>
                        <button type="button" onClick={() => deleteUser(row.id)} className="text-red-600 hover:underline">
                          {isAr ? "حذف" : "Remove"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <form onSubmit={saveAdminSecurity} className="themed-card mt-8 max-w-2xl space-y-5 bg-[var(--surface)] p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              {isAr ? "إعدادات الأمان وحساب الإدارة" : "Admin Account & Security"}
            </h2>

            <div className="flex flex-wrap items-center gap-4 border-b border-[var(--border)] pb-5">
              <Avatar avatarUrl={adminAvatar} initials={user.initials} accent={user.accent} alt={user.name[lang]} className="h-16 w-16 text-base" />
              <div className="space-y-2">
                <label className="cursor-pointer rounded-full bg-[var(--text-primary)] px-4 py-1.5 text-xs font-semibold text-[var(--bg)]">
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleAdminAvatarFile} className="hidden" />
                  {isAr ? "رفع صورة شخصية للمدير" : "Upload Admin Photo"}
                </label>
                {adminAvatar && (
                  <button type="button" onClick={() => setAdminAvatar("")} className="ms-2 text-xs text-red-600 hover:underline">
                    {isAr ? "إزالة" : "Remove"}
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? "اسم مستخدم الإدارة" : "Admin Username"}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? "كلمة المرور الحالية" : "Current Password"}
                </label>
                <input
                  type="password"
                  dir="ltr"
                  value={adminCurrentPw}
                  onChange={(e) => setAdminCurrentPw(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                {isAr ? "كلمة المرور الجديدة للإدارة" : "New Admin Password"}
              </label>
              <input
                type="password"
                dir="ltr"
                minLength={6}
                value={adminNewPw}
                onChange={(e) => setAdminNewPw(e.target.value)}
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm"
              />
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 text-xs">
              <p className="font-semibold text-[var(--text-primary)]">
                {isAr ? "الرابط السري المخفي للوحة الإدارة:" : "Hidden Secret Admin URL:"}
              </p>
              <code className="mt-1.5 block break-all font-mono text-[var(--accent)]" dir="ltr">
                /{lang}/panel/{secretKey}
              </code>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                {isAr
                  ? "رابط /admin معطّل تمامًا ويعيد 404 لحماية اللوحة. يمكنك تغيير المفتاح عبر متغير البيئة MIDAR_ADMIN_PATH."
                  : "Predictable /admin returns 404. Override anytime via MIDAR_ADMIN_PATH env var."}
              </p>
            </div>

            {secNotice && <p className="text-xs font-semibold text-[var(--accent)]">{secNotice}</p>}
            {secError && <p className="text-xs font-semibold text-red-600">{secError}</p>}

            <button type="submit" className="h-11 rounded-full bg-[var(--text-primary)] px-7 text-sm font-semibold text-[var(--bg)] hover:bg-[var(--accent)] hover:text-white">
              {isAr ? "حفظ تغييرات الأمان" : "Save Security Changes"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
