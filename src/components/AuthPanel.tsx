"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { type Lang } from "@/lib/i18n";
import { useAuth } from "@/components/AuthProvider";
import type { PublicUser } from "@/lib/types";
import { PenIcon } from "@/components/Icons";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z" />
    </svg>
  );
}

function MicrosoftIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <rect x="2" y="2" width="9.5" height="9.5" fill="#F25022" />
      <rect x="12.5" y="2" width="9.5" height="9.5" fill="#7FBA00" />
      <rect x="2" y="12.5" width="9.5" height="9.5" fill="#00A4EF" />
      <rect x="12.5" y="12.5" width="9.5" height="9.5" fill="#FFB900" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01ZM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25Z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path d="M12 2A10 10 0 0 0 8.84 21.5c.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5A10 10 0 0 0 12 2Z" />
    </svg>
  );
}

export function AuthPanel({ lang }: { lang: Lang }) {
  const isAr = lang === "ar";
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();

  const initialMode =
    searchParams.get("mode") === "register" ? "register" : "login";
  const nextUrl = searchParams.get("next") || "";
  const oauthSetup = searchParams.get("oauth_setup");
  const oauthEnv = searchParams.get("env");

  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [name, setName] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [username, setUsername] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { identifier, password }
          : { name, nameEn, username, email, password, roleTitle, bio };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        user?: PublicUser;
        error?: string;
        retryAfterSec?: number;
      };

      if (!res.ok || !data.user) {
        if (data.error === "rate_limited") {
          setError(
            isAr
              ? `تم إيقاف المحاولات مؤقتًا للحماية. حاول بعد ${data.retryAfterSec ?? 60} ثانية.`
              : `Too many attempts. Try again in ${data.retryAfterSec ?? 60}s.`
          );
        } else if (data.error === "invalid_credentials") {
          setError(
            isAr
              ? "اسم المستخدم أو البريد أو كلمة المرور غير صحيحة."
              : "Invalid username, email, or password."
          );
        } else if (data.error === "email_exists") {
          setError(
            isAr
              ? "هذا البريد مسجّل بالفعل."
              : "This email is already registered."
          );
        } else if (data.error === "username_exists") {
          setError(
            isAr
              ? "اسم المستخدم مستخدم بالفعل، اختر اسمًا آخر."
              : "This username is already taken."
          );
        } else if (data.error === "weak_password") {
          setError(
            isAr
              ? "يجب أن تتكون كلمة المرور من 6 أحرف على الأقل."
              : "Password must be at least 6 characters."
          );
        } else {
          setError(
            isAr
              ? "يرجى التأكد من صحة البيانات المدخلة."
              : "Please verify your details."
          );
        }
        return;
      }

      setUser(data.user);
      if (nextUrl.startsWith("/")) {
        router.push(nextUrl);
      } else {
        router.push(`/${lang}/dashboard`);
      }
      router.refresh();
    } catch {
      setError(
        isAr
          ? "حدث خطأ غير متوقع، يرجى المحاولة مجددًا."
          : "An unexpected error occurred."
      );
    } finally {
      setLoading(false);
    }
  };

  const oauthProviders = [
    { id: "google", label: isAr ? "Google" : "Google", icon: <GoogleIcon /> },
    { id: "microsoft", label: isAr ? "Microsoft" : "Microsoft", icon: <MicrosoftIcon /> },
    { id: "apple", label: isAr ? "Apple" : "Apple", icon: <AppleIcon /> },
    { id: "github", label: isAr ? "GitHub" : "GitHub", icon: <GitHubIcon /> },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-8 sm:py-14">
      <div className="md-shell grid gap-10 rounded-[28px] p-6 sm:rounded-[34px] sm:p-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold text-[var(--accent)]">
            {isAr ? "بوابة الكتّاب والأعضاء" : "Writers & Members Portal"}
          </p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight text-[var(--text-primary)] sm:text-4xl">
            {isAr
              ? "شارك أفكارك واكتب مقالك القادم في مدار"
              : "Share your ideas and publish on Midar"}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
            {isAr
              ? "أنشئ حسابًا مجانيًا لتحصل على لوحة تحكم خاصة بك لعرض مقالاتك وتحريرها، رفع صورتك الشخصية، وتغيير اسم المستخدم وكلمة المرور بأمان مشفّر."
              : "Create a free account to manage your essays, upload a profile photo, and control your username and password with encrypted server storage."}
          </p>

          <div className="mt-7 flex items-start gap-3 rounded-2xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/12 text-[var(--accent)]">
              <PenIcon className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                {isAr ? "حماية وتشفير كامل للبيانات" : "Encrypted & Protected"}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {isAr
                  ? "كلمات المرور مشفّرة بـ scrypt وقاعدة البيانات مشفّرة بـ AES-256-GCM مع حماية ضد محاولات التخمين."
                  : "Passwords are hashed with scrypt, data is encrypted with AES-256-GCM, and login attempts are rate-limited."}
              </p>
            </div>
          </div>
        </div>

        <div className="themed-card bg-[var(--surface)] p-6 sm:p-8 lg:col-span-7">
          {oauthSetup && (
            <div className="mb-5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-[var(--text-primary)]">
              <p className="font-semibold text-amber-700 dark:text-amber-300">
                {isAr
                  ? `التسجيل عبر ${oauthSetup.toUpperCase()} يحتاج مفاتيح OAuth الرسمية`
                  : `${oauthSetup.toUpperCase()} OAuth requires provider credentials`}
              </p>
              <p className="mt-1 text-[var(--text-secondary)]">
                {isAr
                  ? "لتفعيل الدخول المباشر فعليًا، أضف متغيرات البيئة التالية في السيرفر ثم أعد التشغيل:"
                  : "To activate real provider sign-in, configure these environment variables on your server:"}
              </p>
              <code className="mt-2 block rounded-lg bg-[var(--bg)] px-3 py-1.5 font-mono text-[11px]" dir="ltr">
                {oauthEnv || `${oauthSetup.toUpperCase()}_CLIENT_ID`} &amp; {oauthSetup.toUpperCase()}_CLIENT_SECRET
              </code>
              <p className="mt-2 text-[11px] text-[var(--text-secondary)]">
                {isAr ? "رابط الإعادة (Redirect URI):" : "Redirect URI:"}
              </p>
              <code className="mt-1 block break-all rounded-lg bg-[var(--bg)] px-3 py-1.5 font-mono text-[11px]" dir="ltr">
                https://x.musab74.men/api/auth/oauth/{oauthSetup}/callback
              </code>
            </div>
          )}

          {/* Mode Toggle */}
          <div className="mb-6 grid grid-cols-2 rounded-full bg-[var(--surface-elevated)] p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`rounded-full py-2 text-xs font-semibold transition-all ${
                mode === "login"
                  ? "bg-[var(--text-primary)] text-[var(--bg)] shadow-sm"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {isAr ? "تسجيل الدخول" : "Sign In"}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`rounded-full py-2 text-xs font-semibold transition-all ${
                mode === "register"
                  ? "bg-[var(--text-primary)] text-[var(--bg)] shadow-sm"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {isAr ? "إنشاء حساب جديد" : "Create Account"}
            </button>
          </div>

          {/* Direct OAuth Provider Buttons */}
          <div>
            <p className="mb-2.5 text-center text-[11px] font-medium text-[var(--text-muted)]">
              {isAr
                ? "المتابعة السريعة عبر حسابك"
                : "Continue directly with"}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {oauthProviders.map((p) => (
                <a
                  key={p.id}
                  href={`/api/auth/oauth/${p.id}?lang=${lang}`}
                  className="flex h-10 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:bg-[var(--surface-elevated)]"
                >
                  {p.icon}
                  <span>{p.label}</span>
                </a>
              ))}
            </div>
            <div className="my-5 flex items-center gap-3">
              <span className="h-px flex-1 bg-[var(--border)]" />
              <span className="text-[11px] text-[var(--text-muted)]">
                {isAr ? "أو عبر اسم المستخدم / البريد" : "or with username / email"}
              </span>
              <span className="h-px flex-1 bg-[var(--border)]" />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" ? (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                      {isAr ? "الاسم بالعربية *" : "Name (Arabic) *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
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
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                      {isAr ? "اسم المستخدم (إنجليزي) *" : "Username *"}
                    </label>
                    <input
                      type="text"
                      required
                      dir="ltr"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. ahmed.writer"
                      className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                      {isAr ? "البريد الإلكتروني *" : "Email *"}
                    </label>
                    <input
                      type="email"
                      required
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>
              </>
            ) : (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? "اسم المستخدم أو البريد الإلكتروني *" : "Username or Email *"}
                </label>
                <input
                  type="text"
                  required
                  dir="ltr"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="username or you@example.com"
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                {isAr ? "كلمة المرور *" : "Password *"}
              </label>
              <input
                type="password"
                required
                minLength={6}
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            {mode === "register" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                    {isAr ? "التخصص (اختياري)" : "Specialty (optional)"}
                  </label>
                  <input
                    type="text"
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                    {isAr ? "نبذة قصيرة (اختياري)" : "Short bio (optional)"}
                  </label>
                  <input
                    type="text"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>
            )}

            {error && (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-medium text-red-600 dark:text-red-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="h-12 w-full rounded-full bg-[var(--text-primary)] text-sm font-semibold text-[var(--bg)] transition hover:bg-[var(--accent)] hover:text-white disabled:opacity-50"
            >
              {loading
                ? isAr
                  ? "جارٍ المعالجة..."
                  : "Please wait..."
                : mode === "login"
                  ? isAr
                    ? "تسجيل الدخول"
                    : "Sign In"
                  : isAr
                    ? "إنشاء الحساب والبدء بالكتابة"
                    : "Create Account & Start Writing"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[var(--text-muted)]">
            <Link
              href={`/${lang}`}
              className="underline-offset-4 hover:text-[var(--text-primary)] hover:underline"
            >
              {isAr ? "العودة إلى الصفحة الرئيسية" : "Return to homepage"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
