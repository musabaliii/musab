"use client";

import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDate, getCategoryLabel, type Lang } from "@/lib/i18n";
import { AVATAR_ACCENTS, type PublicUser, type StoredArticle } from "@/lib/types";
import { useAuth } from "@/components/AuthProvider";
import { Avatar } from "@/components/Avatar";
import {
  CheckIcon,
  EyeIcon,
  LogoutIcon,
  PenIcon,
  PlusIcon,
  ShieldIcon,
  TrashIcon,
  UserIcon,
} from "@/components/Icons";

export function AuthorDashboard({ lang }: { lang: Lang }) {
  const isAr = lang === "ar";
  const router = useRouter();
  const { user, setUser, logout } = useAuth();

  const [tab, setTab] = useState<"articles" | "profile" | "security">("articles");
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");
  const [myArticles, setMyArticles] = useState<StoredArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Profile form state
  const [nameAr, setNameAr] = useState(user?.name.ar ?? "");
  const [nameEn, setNameEn] = useState(user?.name.en ?? "");
  const [roleAr, setRoleAr] = useState(user?.bioRole.ar ?? "");
  const [roleEn, setRoleEn] = useState(user?.bioRole.en ?? "");
  const [bioAr, setBioAr] = useState(user?.bio.ar ?? "");
  const [bioEn, setBioEn] = useState(user?.bio.en ?? "");
  const [initials, setInitials] = useState(user?.initials ?? "");
  const [accent, setAccent] = useState(user?.accent ?? AVATAR_ACCENTS[0].value);
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? "");
  const [savingProfile, setSavingProfile] = useState(false);

  // Security form state
  const [username, setUsername] = useState(user?.username ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingSecurity, setSavingSecurity] = useState(false);

  const loadArticles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/articles?mine=1", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { articles: StoredArticle[] };
        setMyArticles(data.articles);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    setNameAr(user.name.ar);
    setNameEn(user.name.en);
    setRoleAr(user.bioRole.ar);
    setRoleEn(user.bioRole.en);
    setBioAr(user.bio.ar);
    setBioEn(user.bio.en);
    setInitials(user.initials);
    setAccent(user.accent);
    setAvatarUrl(user.avatarUrl ?? "");
    setUsername(user.username);
    loadArticles();
  }, [user, loadArticles]);

  const handleAvatarFile = (e: ChangeEvent<HTMLInputElement>) => {
    setErrorMsg("");
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrorMsg(isAr ? "يرجى اختيار ملف صورة صالح." : "Please select a valid image file.");
      return;
    }
    if (file.size > 1_500_000) {
      setErrorMsg(isAr ? "الحد الأقصى لحجم الصورة 1.5 ميجابايت." : "Max image size is 1.5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-20 text-center sm:px-8">
        <div className="md-shell rounded-[28px] p-10">
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
            {isAr ? "لوحة تحكم الكاتب" : "Writer Dashboard"}
          </h1>
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            {isAr
              ? "سجّل دخولك أو أنشئ حسابًا جديدًا لعرض مقالاتك وتحريرها وتعديل صورتك الشخصية وبيانات الدخول."
              : "Sign in or create an account to manage essays, upload your photo, and update your credentials."}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href={`/${lang}/auth?next=/${lang}/dashboard`}
              className="rounded-full bg-[var(--text-primary)] px-6 py-2.5 text-sm font-medium text-[var(--bg)] hover:opacity-90"
            >
              {isAr ? "تسجيل الدخول" : "Sign In"}
            </Link>
            <Link
              href={`/${lang}/auth?mode=register&next=/${lang}/dashboard`}
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-6 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              {isAr ? "إنشاء حساب جديد" : "Create Account"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const publishedCount = myArticles.filter((a) => a.status === "published").length;
  const draftCount = myArticles.filter((a) => a.status === "draft").length;
  const totalReads = myArticles.reduce((acc, a) => acc + (a.views || 0), 0);

  const visibleArticles =
    filter === "all"
      ? myArticles
      : myArticles.filter((a) => a.status === filter);

  const toggleStatus = async (article: StoredArticle) => {
    const nextStatus = article.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/articles/${encodeURIComponent(article.slug)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setMyArticles((prev) =>
        prev.map((a) => (a.slug === article.slug ? { ...a, status: nextStatus } : a))
      );
      router.refresh();
    }
  };

  const deleteArticle = async (article: StoredArticle) => {
    const res = await fetch(`/api/articles/${encodeURIComponent(article.slug)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMyArticles((prev) => prev.filter((a) => a.slug !== article.slug));
      router.refresh();
    }
  };

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setNotice("");
    setErrorMsg("");
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nameAr,
          nameEn,
          roleAr,
          roleEn,
          bioAr,
          bioEn,
          initials,
          accent,
          avatarUrl,
        }),
      });
      const data = (await res.json()) as { user?: PublicUser; error?: string };
      if (!res.ok || !data.user) {
        setErrorMsg(
          isAr ? "تعذّر حفظ التعديلات. تحقق من صحة الصورة." : "Could not save profile changes."
        );
        return;
      }
      setUser(data.user);
      setNotice(isAr ? "تم تحديث ملفك الشخصي وصورتك بنجاح." : "Profile and photo updated.");
      router.refresh();
    } finally {
      setSavingProfile(false);
    }
  };

  const saveSecurity = async (e: FormEvent) => {
    e.preventDefault();
    setNotice("");
    setErrorMsg("");
    if (newPassword && newPassword !== confirmPassword) {
      setErrorMsg(isAr ? "كلمتا المرور غير متطابقتين." : "Passwords do not match.");
      return;
    }
    setSavingSecurity(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          ...(newPassword
            ? { currentPassword, newPassword }
            : {}),
        }),
      });
      const data = (await res.json()) as { user?: PublicUser; error?: string };
      if (!res.ok || !data.user) {
        if (data.error === "wrong_current_password") {
          setErrorMsg(isAr ? "كلمة المرور الحالية غير صحيحة." : "Current password is incorrect.");
        } else if (data.error === "username_exists") {
          setErrorMsg(isAr ? "اسم المستخدم مستخدم بالفعل." : "Username already exists.");
        } else if (data.error === "weak_password") {
          setErrorMsg(isAr ? "كلمة المرور الجديدة 6 أحرف على الأقل." : "Password must be 6+ chars.");
        } else {
          setErrorMsg(isAr ? "تعذّر تحديث بيانات الدخول." : "Could not update credentials.");
        }
        return;
      }
      setUser(data.user);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setNotice(isAr ? "تم تحديث اسم المستخدم وكلمة المرور بأمان." : "Credentials updated safely.");
    } finally {
      setSavingSecurity(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push(`/${lang}`);
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-[1280px] px-3 py-8 sm:px-6 sm:py-12">
      <div className="md-shell rounded-[28px] p-6 sm:rounded-[34px] sm:p-9">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <Avatar
              avatarUrl={user.avatarUrl}
              initials={user.initials}
              accent={user.accent}
              alt={user.name[lang]}
              className="h-16 w-16 text-base shadow-md"
            />
            <div>
              <p className="text-xs font-semibold text-[var(--accent)]">
                {isAr ? "لوحة تحكم العضو" : "Member Dashboard"}
              </p>
              <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
                {user.name[lang]}
              </h1>
              <p className="text-xs text-[var(--text-muted)]" dir="ltr">
                @{user.username} · {user.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/${lang}/write`}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--accent)] px-5 text-xs font-semibold text-white hover:opacity-90"
            >
              <PlusIcon className="h-4 w-4" />
              <span>{isAr ? "كتابة مقالة جديدة" : "New Essay"}</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-xs font-medium text-[var(--text-secondary)] hover:text-red-600"
            >
              <LogoutIcon className="h-4 w-4" />
              <span>{isAr ? "خروج" : "Sign out"}</span>
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: isAr ? "مقالاتي الكلية" : "Total Essays", value: myArticles.length },
            { label: isAr ? "منشورة" : "Published", value: publishedCount },
            { label: isAr ? "مسودات" : "Drafts", value: draftCount },
            { label: isAr ? "إجمالي القراءات" : "Total Reads", value: totalReads },
          ].map((stat) => (
            <div key={stat.label} className="themed-card bg-[var(--surface)] p-5">
              <p className="text-2xl font-semibold text-[var(--text-primary)]">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="mt-7 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setTab("articles");
              setNotice("");
              setErrorMsg("");
            }}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
              tab === "articles"
                ? "bg-[var(--text-primary)] text-[var(--bg)] shadow-sm"
                : "bg-[var(--surface)] text-[var(--text-secondary)] ring-1 ring-[var(--border)]"
            }`}
          >
            <PenIcon className="h-3.5 w-3.5" />
            <span>{isAr ? "مقالاتي وتحريرها" : "My Essays"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("profile");
              setNotice("");
              setErrorMsg("");
            }}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
              tab === "profile"
                ? "bg-[var(--text-primary)] text-[var(--bg)] shadow-sm"
                : "bg-[var(--surface)] text-[var(--text-secondary)] ring-1 ring-[var(--border)]"
            }`}
          >
            <UserIcon className="h-3.5 w-3.5" />
            <span>{isAr ? "الصورة الشخصية والملف" : "Photo & Profile"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("security");
              setNotice("");
              setErrorMsg("");
            }}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
              tab === "security"
                ? "bg-[var(--text-primary)] text-[var(--bg)] shadow-sm"
                : "bg-[var(--surface)] text-[var(--text-secondary)] ring-1 ring-[var(--border)]"
            }`}
          >
            <ShieldIcon className="h-3.5 w-3.5" />
            <span>{isAr ? "اسم المستخدم وكلمة المرور" : "Username & Password"}</span>
          </button>
        </div>

        {notice && (
          <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--accent)]/12 px-4 py-2 text-xs font-semibold text-[var(--accent)]">
            <CheckIcon className="h-4 w-4" />
            <span>{notice}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-medium text-red-600 dark:text-red-400">
            {errorMsg}
          </div>
        )}

        {tab === "articles" ? (
          <div className="mt-6">
            <div className="mb-4 flex flex-wrap gap-2">
              {(
                [
                  { id: "all", label: isAr ? "الكل" : "All" },
                  { id: "published", label: isAr ? "منشورة" : "Published" },
                  { id: "draft", label: isAr ? "مسودات" : "Drafts" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                    filter === f.id
                      ? "bg-[var(--accent)]/15 text-[var(--accent)] ring-1 ring-[var(--accent)]/30"
                      : "bg-[var(--surface)] text-[var(--text-secondary)] ring-1 ring-[var(--border)]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {loading ? (
              <p className="py-12 text-center text-sm text-[var(--text-muted)]">
                {isAr ? "جارٍ التحميل..." : "Loading..."}
              </p>
            ) : visibleArticles.length === 0 ? (
              <div className="themed-card bg-[var(--surface)] px-6 py-16 text-center">
                <p className="text-base font-semibold text-[var(--text-primary)]">
                  {isAr ? "لا توجد مقالات بعد" : "No essays yet"}
                </p>
                <Link
                  href={`/${lang}/write`}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-white hover:opacity-90"
                >
                  <PlusIcon className="h-4 w-4" />
                  <span>{isAr ? "اكتب مقالك الأول" : "Write First Essay"}</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {visibleArticles.map((article) => (
                  <div
                    key={article.slug}
                    className="themed-card flex flex-col gap-4 bg-[var(--surface)] p-4 sm:flex-row sm:items-center"
                  >
                    <img
                      src={article.coverImage}
                      alt={article.coverAlt[lang]}
                      className="h-20 w-full shrink-0 rounded-xl object-cover sm:w-32"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            article.status === "published"
                              ? "bg-[var(--accent)]/12 text-[var(--accent)]"
                              : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                          }`}
                        >
                          {article.status === "published"
                            ? isAr
                              ? "منشور"
                              : "Published"
                            : isAr
                              ? "مسودة"
                              : "Draft"}
                        </span>
                        <span className="text-[var(--text-muted)]">
                          {getCategoryLabel(article.category, lang)} · {formatDate(article.publishedAt, lang)}
                        </span>
                      </div>
                      <h3 className="mt-1.5 truncate text-base font-semibold text-[var(--text-primary)]">
                        {article.title[lang]}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/${lang}/write?edit=${article.slug}`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                      >
                        <PenIcon className="h-3.5 w-3.5" />
                        <span>{isAr ? "تحرير" : "Edit"}</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleStatus(article)}
                        className="h-9 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 text-xs font-medium text-[var(--text-secondary)]"
                      >
                        {article.status === "published"
                          ? isAr
                            ? "إلغاء النشر"
                            : "Unpublish"
                          : isAr
                            ? "نشر"
                            : "Publish"}
                      </button>
                      {article.status === "published" && (
                        <Link
                          href={`/${lang}/articles/${article.slug}`}
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)]"
                        >
                          <EyeIcon className="h-4 w-4" />
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteArticle(article)}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-red-600"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : tab === "profile" ? (
          <form
            onSubmit={saveProfile}
            className="themed-card mt-6 max-w-2xl space-y-5 bg-[var(--surface)] p-6 sm:p-8"
          >
            {/* Avatar Upload */}
            <div className="flex flex-wrap items-center gap-5 border-b border-[var(--border)] pb-5">
              <Avatar
                avatarUrl={avatarUrl}
                initials={initials || user.initials}
                accent={accent}
                alt={user.name[lang]}
                className="h-20 w-20 text-xl shadow-md"
              />
              <div className="flex-1 space-y-2">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {isAr ? "صورتك الشخصية" : "Personal Profile Photo"}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="cursor-pointer rounded-full bg-[var(--text-primary)] px-4 py-1.5 text-xs font-semibold text-[var(--bg)] hover:opacity-90">
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handleAvatarFile}
                      className="hidden"
                    />
                    {isAr ? "رفع صورة من جهازك" : "Upload Photo"}
                  </label>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={() => setAvatarUrl("")}
                      className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-red-600"
                    >
                      {isAr ? "إزالة الصورة" : "Remove"}
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {isAr
                    ? "PNG أو JPG أو WebP — بحد أقصى 1.5 ميجابايت."
                    : "PNG, JPG, or WebP — max 1.5 MB."}
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? "الاسم بالعربية" : "Name (Arabic)"}
                </label>
                <input
                  type="text"
                  value={nameAr}
                  onChange={(e) => setNameAr(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? "الاسم بالإنجليزية" : "Name (English)"}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? "الصفة بالعربية" : "Role (Arabic)"}
                </label>
                <input
                  type="text"
                  value={roleAr}
                  onChange={(e) => setRoleAr(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? "الصفة بالإنجليزية" : "Role (English)"}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={roleEn}
                  onChange={(e) => setRoleEn(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? "الأحرف المختصرة (عند عدم وجود صورة)" : "Initials"}
                </label>
                <input
                  type="text"
                  maxLength={3}
                  dir="ltr"
                  value={initials}
                  onChange={(e) => setInitials(e.target.value.toUpperCase())}
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? "اللون الاحتياطي" : "Fallback Accent"}
                </label>
                <div className="flex flex-wrap gap-2 pt-2">
                  {AVATAR_ACCENTS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setAccent(opt.value)}
                      className={`h-7 w-7 rounded-full ${opt.value} ${
                        accent === opt.value
                          ? "ring-2 ring-[var(--text-primary)] ring-offset-2 ring-offset-[var(--surface)]"
                          : ""
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                {isAr ? "نبذة بالعربية" : "Bio (Arabic)"}
              </label>
              <textarea
                rows={3}
                value={bioAr}
                onChange={(e) => setBioAr(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                {isAr ? "نبذة بالإنجليزية" : "Bio (English)"}
              </label>
              <textarea
                rows={3}
                dir="ltr"
                value={bioEn}
                onChange={(e) => setBioEn(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="h-11 rounded-full bg-[var(--text-primary)] px-7 text-sm font-semibold text-[var(--bg)] hover:bg-[var(--accent)] hover:text-white disabled:opacity-50"
            >
              {savingProfile
                ? isAr
                  ? "جارٍ الحفظ..."
                  : "Saving..."
                : isAr
                  ? "حفظ الملف والصورة"
                  : "Save Profile & Photo"}
            </button>
          </form>
        ) : (
          <form
            onSubmit={saveSecurity}
            className="themed-card mt-6 max-w-xl space-y-4 bg-[var(--surface)] p-6 sm:p-8"
          >
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              {isAr ? "تغيير اسم المستخدم وكلمة المرور" : "Change Username & Password"}
            </h2>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                {isAr ? "اسم المستخدم" : "Username"}
              </label>
              <input
                type="text"
                dir="ltr"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div className="border-t border-[var(--border)] pt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? "كلمة المرور الحالية (مطلوبة لتغيير كلمة المرور)" : "Current Password"}
                </label>
                <input
                  type="password"
                  dir="ltr"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? "كلمة المرور الجديدة" : "New Password"}
                </label>
                <input
                  type="password"
                  dir="ltr"
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? "تأكيد كلمة المرور الجديدة" : "Confirm New Password"}
                </label>
                <input
                  type="password"
                  dir="ltr"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSecurity}
              className="h-11 rounded-full bg-[var(--text-primary)] px-7 text-sm font-semibold text-[var(--bg)] hover:bg-[var(--accent)] hover:text-white disabled:opacity-50"
            >
              {savingSecurity
                ? isAr
                  ? "جارٍ التحديث..."
                  : "Updating..."
                : isAr
                  ? "حفظ بيانات الأمان"
                  : "Update Credentials"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
