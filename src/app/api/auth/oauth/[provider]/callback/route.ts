import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import {
  createSessionToken,
  getPublicOrigin,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import { hashPassword, readDb, writeDb } from "@/lib/serverStore";
import { AVATAR_ACCENTS, normalizeUsername, type UserRecord } from "@/lib/types";

interface OAuthProfile {
  email: string;
  name: string;
  avatarUrl?: string;
}

function makeInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "M";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

async function exchangeGoogle(code: string, redirectUri: string): Promise<OAuthProfile | null> {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });
  if (!tokenRes.ok) return null;
  const tokenData = (await tokenRes.json()) as { access_token?: string };
  if (!tokenData.access_token) return null;

  const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  if (!userRes.ok) return null;
  const info = (await userRes.json()) as {
    email?: string;
    email_verified?: boolean;
    name?: string;
    picture?: string;
  };
  if (!info.email || info.email_verified === false) return null;
  return {
    email: info.email.toLowerCase(),
    name: info.name || info.email.split("@")[0],
    avatarUrl: info.picture,
  };
}

async function exchangeGitHub(code: string, redirectUri: string): Promise<OAuthProfile | null> {
  const clientId = process.env.GITHUB_CLIENT_ID?.trim();
  const clientSecret = process.env.GITHUB_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;

  const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: redirectUri,
    }),
  });
  if (!tokenRes.ok) return null;
  const tokenData = (await tokenRes.json()) as { access_token?: string };
  if (!tokenData.access_token) return null;

  const userRes = await fetch("https://api.github.com/user", {
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
      Accept: "application/vnd.github+json",
    },
  });
  if (!userRes.ok) return null;
  const info = (await userRes.json()) as {
    email?: string | null;
    name?: string | null;
    login?: string;
    avatar_url?: string;
  };

  let email = info.email ?? "";
  if (!email) {
    const emailsRes = await fetch("https://api.github.com/user/emails", {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        Accept: "application/vnd.github+json",
      },
    });
    if (emailsRes.ok) {
      const list = (await emailsRes.json()) as Array<{
        email: string;
        primary: boolean;
        verified: boolean;
      }>;
      email =
        list.find((e) => e.primary && e.verified)?.email ||
        list.find((e) => e.verified)?.email ||
        "";
    }
  }
  if (!email) return null;
  return {
    email: email.toLowerCase(),
    name: info.name || info.login || email.split("@")[0],
    avatarUrl: info.avatar_url,
  };
}

async function exchangeMicrosoft(code: string, redirectUri: string): Promise<OAuthProfile | null> {
  const clientId = process.env.MICROSOFT_CLIENT_ID?.trim();
  const clientSecret = process.env.MICROSOFT_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;

  const tokenRes = await fetch(
    "https://login.microsoftonline.com/common/oauth2/v2.0/token",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    }
  );
  if (!tokenRes.ok) return null;
  const tokenData = (await tokenRes.json()) as { access_token?: string };
  if (!tokenData.access_token) return null;

  const userRes = await fetch("https://graph.microsoft.com/v1.0/me", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  if (!userRes.ok) return null;
  const info = (await userRes.json()) as {
    mail?: string;
    userPrincipalName?: string;
    displayName?: string;
  };
  const email = info.mail || info.userPrincipalName;
  if (!email) return null;
  return {
    email: email.toLowerCase(),
    name: info.displayName || email.split("@")[0],
  };
}

async function exchangeFacebook(code: string, redirectUri: string): Promise<OAuthProfile | null> {
  const clientId = process.env.FACEBOOK_CLIENT_ID?.trim();
  const clientSecret = process.env.FACEBOOK_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;

  const tokenUrl = new URL("https://graph.facebook.com/v20.0/oauth/access_token");
  tokenUrl.searchParams.set("client_id", clientId);
  tokenUrl.searchParams.set("client_secret", clientSecret);
  tokenUrl.searchParams.set("redirect_uri", redirectUri);
  tokenUrl.searchParams.set("code", code);

  const tokenRes = await fetch(tokenUrl.toString());
  if (!tokenRes.ok) return null;
  const tokenData = (await tokenRes.json()) as { access_token?: string };
  if (!tokenData.access_token) return null;

  const userUrl = new URL("https://graph.facebook.com/me");
  userUrl.searchParams.set("fields", "id,name,email,picture.type(large)");
  userUrl.searchParams.set("access_token", tokenData.access_token);

  const userRes = await fetch(userUrl.toString());
  if (!userRes.ok) return null;
  const info = (await userRes.json()) as {
    id?: string;
    name?: string;
    email?: string;
    picture?: { data?: { url?: string } };
  };
  const email = info.email || (info.id ? `fb-${info.id}@facebook.midar.local` : "");
  if (!email) return null;
  return {
    email: email.toLowerCase(),
    name: info.name || "Facebook User",
    avatarUrl: info.picture?.data?.url,
  };
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider: rawProvider } = await context.params;
  const provider = rawProvider.toLowerCase() as
    | "google"
    | "github"
    | "facebook"
    | "microsoft"
    | "apple";

  const stateCookie = req.cookies.get("midar_oauth_state")?.value;
  const stateQuery = req.nextUrl.searchParams.get("state");
  const code = req.nextUrl.searchParams.get("code");

  const origin = getPublicOrigin(req);

  if (!stateCookie || !stateQuery || stateCookie !== stateQuery || !code) {
    return NextResponse.redirect(
      new URL(`/ar/auth?oauth_error=invalid_state`, origin),
      302
    );
  }

  const redirectUri = `${origin}/api/auth/oauth/${provider}/callback`;

  try {
    let profile: OAuthProfile | null = null;
    if (provider === "google") {
      profile = await exchangeGoogle(code, redirectUri);
    } else if (provider === "github") {
      profile = await exchangeGitHub(code, redirectUri);
    } else if (provider === "facebook") {
      profile = await exchangeFacebook(code, redirectUri);
    } else if (provider === "microsoft") {
      profile = await exchangeMicrosoft(code, redirectUri);
    } else {
      return NextResponse.redirect(
        new URL(`/ar/auth?oauth_setup=${encodeURIComponent(provider)}`, origin),
        302
      );
    }

    if (!profile) {
      return NextResponse.redirect(
        new URL(`/ar/auth?oauth_setup=${encodeURIComponent(provider)}`, origin),
        302
      );
    }

    const db = readDb();
    let user = db.users.find((u) => u.email.toLowerCase() === profile.email);
    if (!user) {
      const baseUsername =
        normalizeUsername(profile.email.split("@")[0]) || "member";
      let candidate = baseUsername;
      let n = 1;
      while (db.users.some((u) => u.username.toLowerCase() === candidate)) {
        candidate = `${baseUsername}${n++}`;
      }
      user = {
        id: "usr-" + crypto.randomBytes(4).toString("hex"),
        username: candidate,
        email: profile.email,
        passwordHash: hashPassword(crypto.randomBytes(24).toString("hex")),
        role: "author",
        initials: makeInitials(profile.name),
        accent: AVATAR_ACCENTS[db.users.length % AVATAR_ACCENTS.length].value,
        avatarUrl: profile.avatarUrl,
        provider,
        name: { ar: profile.name, en: profile.name },
        bioRole: { ar: "كاتب مساهم", en: "Contributing Writer" },
        bio: {
          ar: `انضم عبر ${provider}.`,
          en: `Joined via ${provider}.`,
        },
        createdAt: new Date().toISOString(),
      } satisfies UserRecord;
      db.users.push(user);
      writeDb(db);
    } else if (!user.avatarUrl && profile.avatarUrl) {
      user.avatarUrl = profile.avatarUrl;
      writeDb(db);
    }

    const token = createSessionToken(user.id, user.tokenVersion ?? 1);
    const res = NextResponse.redirect(
      new URL(`/ar/dashboard`, origin),
      302
    );
    res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions(req));
    res.cookies.delete("midar_oauth_state");
    return res;
  } catch {
    return NextResponse.redirect(
      new URL(`/ar/auth?oauth_error=exchange_failed`, origin),
      302
    );
  }
}
