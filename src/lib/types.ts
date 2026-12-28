import type { ArticleBlock, Author } from "@/data/articles";
import type { ArticleCategory, Lang } from "@/lib/i18n";

export type UserRole = "admin" | "author";
export type ArticleStatus = "published" | "draft";

export interface UserRecord {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  tokenVersion?: number;
  role: UserRole;
  initials: string;
  accent: string;
  avatarUrl?: string;
  provider?: "local" | "google" | "facebook" | "microsoft" | "apple" | "github";
  name: Record<Lang, string>;
  bioRole: Record<Lang, string>;
  bio: Record<Lang, string>;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  initials: string;
  accent: string;
  avatarUrl?: string;
  provider?: "local" | "google" | "facebook" | "microsoft" | "apple" | "github";
  name: Record<Lang, string>;
  bioRole: Record<Lang, string>;
  bio: Record<Lang, string>;
  createdAt: string;
}

export interface StoredArticle {
  slug: string;
  category: ArticleCategory;
  featured?: boolean;
  status: ArticleStatus;
  publishedAt: string;
  updatedAt?: string;
  readingTime: number;
  views: number;
  coverImage: string;
  authorId: string;
  authorSnapshot?: Author;
  tags: Record<Lang, string[]>;
  title: Record<Lang, string>;
  subtitle: Record<Lang, string>;
  excerpt: Record<Lang, string>;
  coverAlt: Record<Lang, string>;
  blocks: ArticleBlock[];
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  recipientEmail: string;
  read: boolean;
  createdAt: string;
}

export type ThemePresetId =
  | "amber"
  | "emerald"
  | "ocean"
  | "crimson"
  | "violet";

export type SiteStyleId =
  | "porcelain"
  | "editorial-paper"
  | "midnight-gold"
  | "ocean-breeze"
  | "rose-atelier"
  | "monochrome-swiss";

export type LayoutMode =
  | "glass-showcase"
  | "magazine-broadsheet"
  | "minimal-stream"
  | "bento-mosaic"
  | "residia-architectural"
  | "cartivelle-gallery";

export type RadiusPreset = "sharp" | "rounded" | "soft";
export type FontScalePreset = "compact" | "comfortable" | "spacious";
export type TickerSpeed = "slow" | "normal" | "fast";

export interface SiteSettings {
  siteName: Record<Lang, string>;
  siteTagline: Record<Lang, string>;
  designerCredit: Record<Lang, string>;
  contactOwnerName: Record<Lang, string>;
  contactPhone: string;
  contactEmail: string;
  layoutMode: LayoutMode;
  siteStyle: SiteStyleId;
  themePreset: ThemePresetId;
  accentLight: string;
  accentDark: string;
  secondaryLight: string;
  secondaryDark: string;
  radiusPreset: RadiusPreset;
  fontScale: FontScalePreset;
  showTicker: boolean;
  tickerSpeed: TickerSpeed;
  tickerLabel: Record<Lang, string>;
}

export interface ThemePreset {
  id: ThemePresetId;
  name: Record<Lang, string>;
  accentLight: string;
  accentDark: string;
  secondaryLight: string;
  secondaryDark: string;
  swatch: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "emerald",
    name: { ar: "زمردي هادئ", en: "Calm Emerald" },
    accentLight: "#0f766e",
    accentDark: "#2dd4bf",
    secondaryLight: "#b45309",
    secondaryDark: "#f59e0b",
    swatch: "linear-gradient(135deg, #0f766e, #2dd4bf)",
  },
  {
    id: "amber",
    name: { ar: "كهرماني تحريري", en: "Editorial Amber" },
    accentLight: "#b45309",
    accentDark: "#f59e0b",
    secondaryLight: "#0f766e",
    secondaryDark: "#2dd4bf",
    swatch: "linear-gradient(135deg, #b45309, #f59e0b)",
  },
  {
    id: "ocean",
    name: { ar: "أزرق بحري", en: "Deep Ocean" },
    accentLight: "#1d4ed8",
    accentDark: "#60a5fa",
    secondaryLight: "#0e7490",
    secondaryDark: "#22d3ee",
    swatch: "linear-gradient(135deg, #1d4ed8, #60a5fa)",
  },
  {
    id: "crimson",
    name: { ar: "حبر قرمزي", en: "Crimson Ink" },
    accentLight: "#be123c",
    accentDark: "#fb7185",
    secondaryLight: "#9f1239",
    secondaryDark: "#fda4af",
    swatch: "linear-gradient(135deg, #be123c, #fb7185)",
  },
  {
    id: "violet",
    name: { ar: "بنفسجي ليلي", en: "Midnight Violet" },
    accentLight: "#6d28d9",
    accentDark: "#a78bfa",
    secondaryLight: "#4338ca",
    secondaryDark: "#818cf8",
    swatch: "linear-gradient(135deg, #6d28d9, #a78bfa)",
  },
];

export interface SiteStyleOption {
  id: SiteStyleId;
  name: Record<Lang, string>;
  description: Record<Lang, string>;
  previewBg: string;
  previewSurface: string;
  previewAccent: string;
  accentLight: string;
  accentDark: string;
  secondaryLight: string;
  secondaryDark: string;
  radiusPreset: RadiusPreset;
}

export interface LayoutModeOption {
  id: LayoutMode;
  name: Record<Lang, string>;
  description: Record<Lang, string>;
  suggestedStyle: SiteStyleId;
}

export const LAYOUT_MODES: LayoutModeOption[] = [
  {
    id: "glass-showcase",
    name: { ar: "الواجهة الزجاجية العائمة", en: "Floating Glass Showcase" },
    description: {
      ar: "شريط كبسولي عائم وهيرو زجاجي ودبابيس تفاعلية ومؤشر قراءة",
      en: "Floating capsule nav, frosted hero shell, pins & reading pulse",
    },
    suggestedStyle: "porcelain",
  },
  {
    id: "magazine-broadsheet",
    name: { ar: "المجلة والصحيفة الكلاسيكية", en: "Classic Broadsheet" },
    description: {
      ar: "ترويسة صحيفة عريضة، أعمدة تحريرية مقسّمة بخطوط، وعرض مجلة",
      en: "Classic masthead, editorial columns with crisp dividers & issue index",
    },
    suggestedStyle: "editorial-paper",
  },
  {
    id: "minimal-stream",
    name: { ar: "القراءة الهادئة المركّزة", en: "Minimal Reading Stream" },
    description: {
      ar: "عمود واحد مركزي نظيف لقراءة المقالات بتركيز تام دون تشتيت",
      en: "Clean centered single-column editorial stream for distraction-free reading",
    },
    suggestedStyle: "monochrome-swiss",
  },
  {
    id: "bento-mosaic",
    name: { ar: "شبكة البينتو العصرية", en: "Modern Bento Mosaic" },
    description: {
      ar: "تصميم مربعات وبطاقات غير متماثلة مع إحصاءات ومربعات تفاعلية",
      en: "Asymmetric bento tiles combining cover story, stats & feature blocks",
    },
    suggestedStyle: "midnight-gold",
  },
  {
    id: "residia-architectural",
    name: { ar: "المعماري الفاخر (Residia)", en: "Residia Architectural" },
    description: {
      ar: "تصميم معماري فاخر: هيرو كامل الشاشة بـ 3 تبويبات، بطاقات بمواصفات بيضاء، وأقسام داكنة بعنبر دافئ",
      en: "Luxury architectural editorial: full-bleed 3-tab hero, floating white spec cards & charcoal-amber bands",
    },
    suggestedStyle: "editorial-paper",
  },
  {
    id: "cartivelle-gallery",
    name: { ar: "معرض كارتيفيل (Cartivelle)", en: "Cartivelle Gallery" },
    description: {
      ar: "معرض إسكندنافي أبيض ناصع: شريط أزرق علوي، هيرو منقسم 50/50، أيقونات دائرية، وبطاقات استوديو بلمسة كوبالت",
      en: "Scandinavian gallery storefront: cobalt top strip, 50/50 split hero, circular categories & studio cards",
    },
    suggestedStyle: "monochrome-swiss",
  },
];

export const SITE_STYLES: SiteStyleOption[] = [
  {
    id: "porcelain",
    name: { ar: "زجاج خزفي هادئ", en: "Airy Porcelain" },
    description: { ar: "خلفية فاتحة زجاجية مع لمسة زمردية", en: "Frosted glass & calm emerald" },
    previewBg: "#eef2f1",
    previewSurface: "#ffffff",
    previewAccent: "#0f766e",
    accentLight: "#0f766e",
    accentDark: "#2dd4bf",
    secondaryLight: "#b45309",
    secondaryDark: "#f59e0b",
    radiusPreset: "soft",
  },
  {
    id: "editorial-paper",
    name: { ar: "ورق تحريري دافئ", en: "Warm Editorial" },
    description: { ar: "ملمس مجلات ورقية دافئة مع كهرماني", en: "Warm cream paper & terracotta" },
    previewBg: "#f5efe4",
    previewSurface: "#fffdf8",
    previewAccent: "#b45309",
    accentLight: "#b45309",
    accentDark: "#f59e0b",
    secondaryLight: "#0f766e",
    secondaryDark: "#2dd4bf",
    radiusPreset: "rounded",
  },
  {
    id: "midnight-gold",
    name: { ar: "فخامة داكنة ذهبية", en: "Midnight Gold" },
    description: { ar: "خلفية داكنة فاخرة مع لمسات ذهبية", en: "Deep obsidian with gold accents" },
    previewBg: "#0b0d12",
    previewSurface: "#151922",
    previewAccent: "#eab308",
    accentLight: "#ca8a04",
    accentDark: "#facc15",
    secondaryLight: "#0f766e",
    secondaryDark: "#2dd4bf",
    radiusPreset: "soft",
  },
  {
    id: "ocean-breeze",
    name: { ar: "نسيم بحري أزرق", en: "Ocean Breeze" },
    description: { ar: "أزرق سماوي عصري وتباين نقي", en: "Crisp sky canvas & royal blue" },
    previewBg: "#eaf2fb",
    previewSurface: "#ffffff",
    previewAccent: "#1d4ed8",
    accentLight: "#1d4ed8",
    accentDark: "#60a5fa",
    secondaryLight: "#0e7490",
    secondaryDark: "#22d3ee",
    radiusPreset: "soft",
  },
  {
    id: "rose-atelier",
    name: { ar: "استوديو قرمزي", en: "Rose Atelier" },
    description: { ar: "خلفية عاجية ناعمة مع قرمزي أنيق", en: "Soft ivory with crimson ink" },
    previewBg: "#faf0f3",
    previewSurface: "#ffffff",
    previewAccent: "#be123c",
    accentLight: "#be123c",
    accentDark: "#fb7185",
    secondaryLight: "#6d28d9",
    secondaryDark: "#a78bfa",
    radiusPreset: "rounded",
  },
  {
    id: "monochrome-swiss",
    name: { ar: "سويسري أحادي اللون", en: "Swiss Monochrome" },
    description: { ar: "تباين حاد أبيض وأسود بحواف دقيقة", en: "High-contrast black & white grid" },
    previewBg: "#f4f4f5",
    previewSurface: "#ffffff",
    previewAccent: "#18181b",
    accentLight: "#18181b",
    accentDark: "#f4f4f5",
    secondaryLight: "#52525b",
    secondaryDark: "#a1a1aa",
    radiusPreset: "sharp",
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: { ar: "مدار", en: "Midar" },
  siteTagline: {
    ar: "منصة مقالات في التقنية والتصميم والثقافة",
    en: "An editorial journal on technology, design & culture",
  },
  designerCredit: {
    ar: "تصميم مصعب الابراهيمي",
    en: "Designed by Musab Al-Ibrahimi",
  },
  contactOwnerName: {
    ar: "مصعب الابراهيمي",
    en: "Musab Al-Ibrahimi",
  },
  contactPhone: "+9647810115060",
  contactEmail: "musab742000@googlemail.com",
  layoutMode: "glass-showcase",
  siteStyle: "porcelain",
  themePreset: "emerald",
  accentLight: "#0f766e",
  accentDark: "#2dd4bf",
  secondaryLight: "#b45309",
  secondaryDark: "#f59e0b",
  radiusPreset: "soft",
  fontScale: "comfortable",
  showTicker: true,
  tickerSpeed: "normal",
  tickerLabel: {
    ar: "شريط المقالات",
    en: "Latest Essays",
  },
};

export const COVER_IMAGE_OPTIONS = [
  { url: "/images/quiet-software.jpg", ar: "تقنية هادئة", en: "Quiet Software" },
  { url: "/images/arabic-typography.jpg", ar: "تصميم وحروف", en: "Typography" },
  { url: "/images/deep-work-rituals.jpg", ar: "عمل عميق", en: "Deep Work" },
  { url: "/images/digital-minimalism.jpg", ar: "فناء معماري", en: "Courtyard" },
  { url: "/images/ai-human-craft.jpg", ar: "ذكاء وحرفة", en: "Craft & AI" },
  { url: "/images/modern-libraries.jpg", ar: "مكتبة وقراءة", en: "Modern Library" },
];

export const AVATAR_ACCENTS = [
  { value: "bg-teal-800 text-teal-50", ar: "فيروزي", en: "Teal" },
  { value: "bg-amber-700 text-amber-50", ar: "كهرماني", en: "Amber" },
  { value: "bg-stone-800 text-stone-50", ar: "فحمي", en: "Charcoal" },
  { value: "bg-orange-800 text-orange-50", ar: "برتقالي داكن", en: "Rust" },
  { value: "bg-blue-800 text-blue-50", ar: "أزرق ملكي", en: "Cobalt" },
  { value: "bg-emerald-800 text-emerald-50", ar: "زمردي", en: "Emerald" },
  { value: "bg-rose-800 text-rose-50", ar: "قرمزي", en: "Crimson" },
  { value: "bg-violet-800 text-violet-50", ar: "بنفسجي", en: "Violet" },
];

export interface DatabaseSchema {
  users: UserRecord[];
  articles: StoredArticle[];
  messages: ContactMessage[];
  settings: SiteSettings;
}

export function getRadiusValue(preset: RadiusPreset): string {
  if (preset === "sharp") return "0.625rem";
  if (preset === "soft") return "1.375rem";
  return "1rem";
}

export function getFontScaleValue(preset: FontScalePreset): string {
  if (preset === "compact") return "15px";
  if (preset === "spacious") return "17px";
  return "16px";
}

export function getTickerDuration(speed: TickerSpeed): string {
  if (speed === "slow") return "55s";
  if (speed === "fast") return "22s";
  return "36s";
}

export function toPublicUser(user: UserRecord): PublicUser {
  const { passwordHash: _ignored, ...rest } = user;
  void _ignored;
  return rest;
}

export function userToAuthor(user: PublicUser | UserRecord): Author {
  return {
    id: user.id,
    username: user.username,
    avatarUrl: user.avatarUrl,
    initials: user.initials,
    accent: user.accent,
    name: user.name,
    role: user.bioRole,
    bio: user.bio,
  };
}

export function normalizeUsername(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9._-]/g, "")
    .slice(0, 32);
}

export function buildSlug(title: string): string {
  const latin = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 48);
  const stamp = Date.now().toString(36).slice(-5);
  return latin ? `${latin}-${stamp}` : `essay-${stamp}`;
}

export function formatWhatsAppNumber(phone: string): string {
  return phone.replace(/[^\d]/g, "");
}
