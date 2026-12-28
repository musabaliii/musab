import crypto from "crypto";
import fs from "fs";
import path from "path";
import { articles as seedArticles, authors as seedAuthors } from "@/data/articles";
import {
  DEFAULT_SITE_SETTINGS,
  normalizeUsername,
  type DatabaseSchema,
  type SiteSettings,
  type StoredArticle,
  type UserRecord,
  userToAuthor,
} from "@/lib/types";
import type { Author } from "@/data/articles";

const DATA_DIR = path.join(process.cwd(), "data");
const LEGACY_DB_FILE = path.join(DATA_DIR, "midar-db.json");
const ENC_DB_FILE = path.join(DATA_DIR, "midar-db.enc");
const KEY_FILE = path.join(DATA_DIR, ".midar-key");

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getEncryptionKey(): Buffer {
  ensureDataDir();
  const envKey = process.env.MIDAR_ENCRYPTION_KEY?.trim();
  if (envKey) {
    return crypto.createHash("sha256").update(envKey).digest();
  }
  if (fs.existsSync(KEY_FILE)) {
    const hex = fs.readFileSync(KEY_FILE, "utf8").trim();
    if (/^[0-9a-f]{64}$/i.test(hex)) {
      return Buffer.from(hex, "hex");
    }
  }
  const key = crypto.randomBytes(32);
  fs.writeFileSync(KEY_FILE, key.toString("hex"), { encoding: "utf8", mode: 0o600 });
  return key;
}

function encryptPayload(plaintext: string): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `v1:${iv.toString("base64")}:${authTag.toString("base64")}:${encrypted.toString("base64")}`;
}

function decryptPayload(envelope: string): string {
  const parts = envelope.split(":");
  if (parts.length !== 4 || parts[0] !== "v1") {
    throw new Error("Invalid encrypted database envelope");
  }
  const key = getEncryptionKey();
  const iv = Buffer.from(parts[1], "base64");
  const authTag = Buffer.from(parts[2], "base64");
  const ciphertext = Buffer.from(parts[3], "base64");
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function normalizeUserRecord(u: Partial<UserRecord> & { id: string; email: string }): UserRecord {
  const fallbackUsername = normalizeUsername(u.email.split("@")[0] || u.id) || u.id;
  return {
    id: u.id,
    username: normalizeUsername(u.username ?? "") || fallbackUsername,
    email: u.email.toLowerCase(),
    passwordHash: u.passwordHash ?? hashPassword(crypto.randomBytes(18).toString("hex")),
    tokenVersion: typeof u.tokenVersion === "number" ? u.tokenVersion : 1,
    role: u.role === "admin" ? "admin" : "author",
    initials: u.initials || "M",
    accent: u.accent || "bg-teal-800 text-teal-50",
    avatarUrl: u.avatarUrl,
    provider: u.provider ?? "local",
    name: u.name ?? { ar: fallbackUsername, en: fallbackUsername },
    bioRole: u.bioRole ?? { ar: "كاتب مساهم", en: "Contributing Writer" },
    bio: u.bio ?? { ar: "", en: "" },
    createdAt: u.createdAt ?? new Date().toISOString(),
  };
}

function createInitialDb(): DatabaseSchema {
  const now = new Date().toISOString();
  const adminUser: UserRecord = {
    id: "admin",
    username: "musab",
    email: "admin@midar.com",
    passwordHash: hashPassword("Admin@1234"),
    role: "admin",
    initials: "MI",
    accent: "bg-teal-800 text-teal-50",
    provider: "local",
    name: { ar: "مصعب الابراهيمي", en: "Musab Al-Ibrahimi" },
    bioRole: {
      ar: "مؤسس المنصة ومصمم الواجهة",
      en: "Platform Founder & Designer",
    },
    bio: {
      ar: "مؤسس ومصمم منصة مدار، مهتم ببناء منصات تحريرية هادئة وثنائية اللغة تحترم وقت القارئ.",
      en: "Founder and designer of Midar, focused on crafting calm bilingual editorial experiences.",
    },
    createdAt: "2026-11-01T08:00:00.000Z",
  };

  const seedUsers: UserRecord[] = [
    adminUser,
    ...seedAuthors.map((author) => ({
      id: author.id,
      username: author.id,
      email: `${author.id}@midar.com`,
      passwordHash: hashPassword("Midar@1234"),
      role: "author" as const,
      initials: author.initials,
      accent: author.accent,
      provider: "local" as const,
      name: author.name,
      bioRole: author.role,
      bio: author.bio,
      createdAt: "2026-11-05T08:00:00.000Z",
    })),
  ];

  const initialArticles: StoredArticle[] = seedArticles.map((article) => ({
    ...article,
    status: "published" as const,
    updatedAt: article.publishedAt + "T10:00:00.000Z",
  }));

  return {
    users: seedUsers,
    articles: initialArticles,
    messages: [
      {
        id: "msg-welcome",
        name: "أحمد السعيد",
        email: "ahmed@example.com",
        subject: "اقتراح مقال في التصميم",
        message:
          "أعجبتني تجربة القراءة الهادئة في مدار! أودّ المشاركة بمقال حول تصميم أنظمة الألوان للوضع الليلي.",
        recipientEmail: DEFAULT_SITE_SETTINGS.contactEmail,
        read: false,
        createdAt: now,
      },
    ],
    settings: { ...DEFAULT_SITE_SETTINGS },
  };
}

function hydrateSchema(parsed: Partial<DatabaseSchema>): DatabaseSchema {
  return {
    users: Array.isArray(parsed.users)
      ? parsed.users.map((u) => normalizeUserRecord(u))
      : [],
    articles: Array.isArray(parsed.articles) ? parsed.articles : [],
    messages: Array.isArray(parsed.messages) ? parsed.messages : [],
    settings: {
      ...DEFAULT_SITE_SETTINGS,
      ...(parsed.settings ?? {}),
      contactOwnerName:
        parsed.settings?.contactOwnerName ?? DEFAULT_SITE_SETTINGS.contactOwnerName,
      contactPhone:
        parsed.settings?.contactPhone || DEFAULT_SITE_SETTINGS.contactPhone,
      contactEmail:
        parsed.settings?.contactEmail || DEFAULT_SITE_SETTINGS.contactEmail,
    },
  };
}

function ensureEncryptedDb(): void {
  ensureDataDir();
  if (fs.existsSync(ENC_DB_FILE)) return;

  // Migrate any legacy plaintext DB into AES-256-GCM encrypted file and remove plaintext
  if (fs.existsSync(LEGACY_DB_FILE)) {
    try {
      const legacyRaw = fs.readFileSync(LEGACY_DB_FILE, "utf8");
      const parsed = hydrateSchema(JSON.parse(legacyRaw) as Partial<DatabaseSchema>);
      writeDb(parsed);
      fs.unlinkSync(LEGACY_DB_FILE);
      return;
    } catch {
      // Fall through to creating fresh encrypted DB
    }
  }

  writeDb(createInitialDb());
}

export function readDb(): DatabaseSchema {
  ensureEncryptedDb();
  try {
    const envelope = fs.readFileSync(ENC_DB_FILE, "utf8");
    const decrypted = decryptPayload(envelope);
    const parsed = JSON.parse(decrypted) as Partial<DatabaseSchema>;
    return hydrateSchema(parsed);
  } catch {
    const fallback = createInitialDb();
    writeDb(fallback);
    return fallback;
  }
}

export function writeDb(db: DatabaseSchema): void {
  ensureDataDir();
  const serialized = JSON.stringify(db);
  const encrypted = encryptPayload(serialized);
  const tmpFile = ENC_DB_FILE + ".tmp";
  fs.writeFileSync(tmpFile, encrypted, { encoding: "utf8", mode: 0o600 });
  fs.renameSync(tmpFile, ENC_DB_FILE);
  // Ensure no plaintext copy remains
  if (fs.existsSync(LEGACY_DB_FILE)) {
    try {
      fs.unlinkSync(LEGACY_DB_FILE);
    } catch {
      // Ignore cleanup errors
    }
  }
}

export function getEncryptionStatus(): {
  encryptedAtRest: boolean;
  algorithm: string;
  file: string;
  plaintextRemoved: boolean;
} {
  return {
    encryptedAtRest: fs.existsSync(ENC_DB_FILE),
    algorithm: "AES-256-GCM + scrypt",
    file: "data/midar-db.enc",
    plaintextRemoved: !fs.existsSync(LEGACY_DB_FILE),
  };
}

export function getSiteSettings(): SiteSettings {
  return readDb().settings;
}

export function hydrateArticle(
  article: StoredArticle,
  users: UserRecord[]
): StoredArticle {
  const user = users.find((u) => u.id === article.authorId);
  const authorSnapshot: Author = user
    ? userToAuthor(user)
    : article.authorSnapshot ??
      seedAuthors.find((a) => a.id === article.authorId) ??
      seedAuthors[0];
  return {
    ...article,
    authorSnapshot,
  };
}

export function getPublishedArticles(): StoredArticle[] {
  const db = readDb();
  return db.articles
    .filter((a) => a.status === "published")
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .map((a) => hydrateArticle(a, db.users));
}

export function getAllAuthors(): Author[] {
  const db = readDb();
  return db.users.map((u) => userToAuthor(u));
}

export function getPublishedArticleBySlug(slug: string): StoredArticle | null {
  const db = readDb();
  const found = db.articles.find(
    (a) => a.slug === slug && a.status === "published"
  );
  if (!found) return null;
  return hydrateArticle(found, db.users);
}

export function getArticleBySlugAny(slug: string): StoredArticle | null {
  const db = readDb();
  const found = db.articles.find((a) => a.slug === slug);
  if (!found) return null;
  return hydrateArticle(found, db.users);
}
