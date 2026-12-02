import { NextResponse, type NextRequest } from "next/server";
import * as jose from "jose";
import { getJwtSecret } from "@/lib/jwtSecret";

const ADMIN_BASE = "/4bm-4dm1n";
const LOGIN_PATH = `${ADMIN_BASE}/login`;

// dev only: Turbopack/React dev tooling need eval(); never sent in production
const isDev = process.env.NODE_ENV === "development";

/**
 * Content-Security-Policy. Scripts run only with this request's nonce; 'strict-dynamic'
 * lets those trusted scripts load their own (GTM/GA, reCAPTCHA, TinyMCE). Styles stay
 * 'unsafe-inline' (animations, TinyMCE and inline style attributes need it).
 */
function buildCsp(nonce: string) {
  return [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.tiny.cloud https://cdn.jsdelivr.net`,
    `img-src 'self' data: blob: https:`,
    `font-src 'self' data: https://fonts.gstatic.com https://cdn.tiny.cloud`,
    `connect-src 'self' https://*.google.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.tiny.cloud https://*.tinymce.com https://*.dropboxapi.com https://*.dropboxusercontent.com`,
    `media-src 'self' blob: https://*.dropboxusercontent.com`,
    `frame-src 'self' https://www.google.com https://maps.google.com https://www.recaptcha.net https://www.googletagmanager.com`,
    `worker-src 'self' blob:`,
    `object-src 'none'`,
    `base-uri 'self'`,
    `form-action 'self'`,
    `frame-ancestors 'self'`,
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

function generateNonce() {
  return btoa(crypto.randomUUID());
}

function withSecurityHeaders(response: NextResponse, csp: string) {
  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  return response;
}

const hasValidToken = async (request: NextRequest) => {
  const token = request.cookies.get("adminToken")?.value;
  const secret = getJwtSecret();
  if (!token || !secret) return false;
  try {
    await jose.jwtVerify(token, secret);
    return true;
  } catch {
    return false;
  }
};

export async function proxy(request: NextRequest) {
  const nonce = generateNonce();
  const csp = buildCsp(nonce);
  const { pathname } = request.nextUrl;

  // Admin console gate (optimistic check; API routes verify the token themselves).
  if (pathname === ADMIN_BASE || pathname.startsWith(`${ADMIN_BASE}/`)) {
    const isLoginPage = pathname === LOGIN_PATH;
    const signedIn = await hasValidToken(request);

    if (isLoginPage && signedIn) {
      return withSecurityHeaders(NextResponse.redirect(new URL(ADMIN_BASE, request.url)), csp);
    }
    if (!isLoginPage && !signedIn) {
      return withSecurityHeaders(NextResponse.redirect(new URL(LOGIN_PATH, request.url)), csp);
    }
  }

  // Next reads the nonce from the request CSP header and adds it to its own scripts;
  // layouts read x-nonce for the admin-entered tracking scripts.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  return withSecurityHeaders(
    NextResponse.next({ request: { headers: requestHeaders } }),
    csp,
  );
}

// Pages only: API routes, build assets, image optimizer and public files are skipped.
// Must be literal strings (read statically at build time).
export const config = {
  matcher: [
    "/((?!api/|_next/static|_next/image|assets/|favicon.ico|robots.txt|sitemap.xml).*)",
  ],
};
