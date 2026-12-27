declare module "next" {
  export interface NextConfig {
    images?: {
      unoptimized?: boolean;
      [key: string]: unknown;
    };
    turbopack?: Record<string, unknown>;
    [key: string]: unknown;
  }

  export interface Metadata {
    title?:
      | string
      | {
          default?: string;
          template?: string;
          absolute?: string;
        };
    description?: string;
    [key: string]: unknown;
  }
}

declare module "next/types.js" {
  export type { Metadata, NextConfig } from "next";
  export type ResolvingMetadata = Promise<Record<string, unknown>>;
  export type ResolvingViewport = Promise<Record<string, unknown>>;
}

declare module "next/link" {
  import type { AnchorHTMLAttributes, ReactNode } from "react";
  export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
    href: string;
    replace?: boolean;
    scroll?: boolean;
    prefetch?: boolean;
    children?: ReactNode;
  }
  export default function Link(props: LinkProps): ReactNode;
}

declare module "next/navigation" {
  export function notFound(): never;
  export function redirect(url: string, type?: string): never;
  export function usePathname(): string;
  export function useSearchParams(): URLSearchParams;
  export function useRouter(): {
    push: (href: string) => void;
    replace: (href: string) => void;
    back: () => void;
    refresh: () => void;
  };
}

declare module "next/headers" {
  export interface CookieItem {
    name: string;
    value: string;
  }
  export interface CookieStore {
    get(name: string): CookieItem | undefined;
    getAll(): CookieItem[];
  }
  export function cookies(): Promise<CookieStore>;
  export function headers(): Promise<Headers>;
}

declare module "next/server" {
  export class NextRequest extends Request {
    nextUrl: URL;
    cookies: {
      get(name: string): { name: string; value: string } | undefined;
    };
  }
  export interface ResponseCookieOptions {
    httpOnly?: boolean;
    secure?: boolean;
    sameSite?: "lax" | "strict" | "none";
    path?: string;
    maxAge?: number;
  }
  export class NextResponse extends Response {
    cookies: {
      set(name: string, value: string, options?: ResponseCookieOptions): void;
      delete(name: string): void;
    };
    static json<T = unknown>(data: T, init?: ResponseInit): NextResponse;
    static redirect(url: string | URL, status?: number): NextResponse;
  }
}

declare module "next/server.js" {
  export { NextRequest, NextResponse } from "next/server";
  export type { ResponseCookieOptions } from "next/server";
}

declare module "next/font/google" {
  interface FontOptions {
    subsets?: string[];
    weight?: string | string[];
    variable?: string;
    display?: string;
    [key: string]: unknown;
  }
  interface FontResult {
    className: string;
    variable: string;
    style: { fontFamily: string };
  }
  export function IBM_Plex_Sans(options?: FontOptions): FontResult;
  export function IBM_Plex_Sans_Arabic(options?: FontOptions): FontResult;
}
