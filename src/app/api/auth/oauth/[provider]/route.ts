import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getPublicOrigin } from "@/lib/auth";

type ProviderId = "google" | "github" | "facebook" | "microsoft" | "apple";

const PROVIDERS: Record<
  ProviderId,
  {
    envId: string;
    envSecret: string;
    authUrl: (clientId: string, redirectUri: string, state: string) => string;
  }
> = {
  google: {
    envId: "GOOGLE_CLIENT_ID",
    envSecret: "GOOGLE_CLIENT_SECRET",
    authUrl: (clientId, redirectUri, state) =>
      `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent("openid email profile")}&state=${state}`,
  },
  microsoft: {
    envId: "MICROSOFT_CLIENT_ID",
    envSecret: "MICROSOFT_CLIENT_SECRET",
    authUrl: (clientId, redirectUri, state) =>
      `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent("openid email profile")}&state=${state}`,
  },
  apple: {
    envId: "APPLE_CLIENT_ID",
    envSecret: "APPLE_CLIENT_SECRET",
    authUrl: (clientId, redirectUri, state) =>
      `https://appleid.apple.com/auth/authorize?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent("name email")}&response_mode=form_post&state=${state}`,
  },
  github: {
    envId: "GITHUB_CLIENT_ID",
    envSecret: "GITHUB_CLIENT_SECRET",
    authUrl: (clientId, redirectUri, state) =>
      `https://github.com/login/oauth/authorize?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent("read:user user:email")}&state=${state}`,
  },
  facebook: {
    envId: "FACEBOOK_CLIENT_ID",
    envSecret: "FACEBOOK_CLIENT_SECRET",
    authUrl: (clientId, redirectUri, state) =>
      `https://www.facebook.com/v20.0/dialog/oauth?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent("email,public_profile")}&response_type=code&state=${state}`,
  },
};

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider: rawProvider } = await context.params;
  const provider = rawProvider.toLowerCase() as ProviderId;
  const config = PROVIDERS[provider];

  if (!config) {
    return NextResponse.json({ error: "unknown_provider" }, { status: 404 });
  }

  const clientId = process.env[config.envId]?.trim();
  const clientSecret = process.env[config.envSecret]?.trim();
  const lang = req.nextUrl.searchParams.get("lang") === "en" ? "en" : "ar";

  const origin = getPublicOrigin(req);

  if (!clientId || !clientSecret) {
    const backUrl = new URL(
      `/${lang}/auth?oauth_setup=${encodeURIComponent(provider)}&env=${encodeURIComponent(config.envId)}`,
      origin
    );
    return NextResponse.redirect(backUrl, 302);
  }

  const state = crypto.randomBytes(16).toString("hex");
  const redirectUri = `${origin}/api/auth/oauth/${provider}/callback`;
  const authEndpoint = config.authUrl(clientId, redirectUri, state);

  const res = NextResponse.redirect(authEndpoint, 302);
  res.cookies.set("midar_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: origin.startsWith("https://"),
    path: "/",
    maxAge: 600,
  });
  return res;
}
