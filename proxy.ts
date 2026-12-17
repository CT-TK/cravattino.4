import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "./lib/auth";

const origin = (u?: string) => {
  try {
    return u ? new URL(u).origin : "";
  } catch {
    return "";
  }
};

function csp(nonce: string) {
  const dev = process.env.NODE_ENV === "development";
  const supa = origin(process.env.SUPABASE_URL);
  const analytics = origin(process.env.NEXT_PUBLIC_ANALYTICS_SRC);
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}${analytics ? " " + analytics : ""}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob:${supa ? " " + supa : ""}`,
    "font-src 'self'",
    `connect-src 'self'${analytics ? " " + analytics : ""}${dev ? " ws:" : ""}`,
    `media-src 'self'${supa ? " " + supa : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "frame-src 'none'",
    "worker-src 'self' blob:",
    ...(dev ? [] : ["upgrade-insecure-requests"])
  ].join("; ");
}

function preferredLocale(req: NextRequest) {
  const saved = req.cookies.get("cv_lang")?.value;
  if (saved === "en" || saved === "ar") return saved;
  const al = req.headers.get("accept-language") || "";
  return /^ar\b/i.test(al.trim()) ? "ar" : "en";
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const ok = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
    if (!ok) return NextResponse.redirect(new URL("/admin/login", req.url));
  }

  const first = pathname.split("/")[1];
  const isPublicPage = !["admin", "media", "api"].includes(first) && !pathname.includes(".");
  if (isPublicPage && first !== "en" && first !== "ar") {
    const url = req.nextUrl.clone();
    url.pathname = `/${preferredLocale(req)}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const policy = csp(nonce);
  const reqHeaders = new Headers(req.headers);
  reqHeaders.set("x-nonce", nonce);
  reqHeaders.set("Content-Security-Policy", policy);
  const res = NextResponse.next({ request: { headers: reqHeaders } });
  res.headers.set("Content-Security-Policy", policy);
  return res;
}

export const config = {
  matcher: [
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico|icon.svg|robots.txt|sitemap.xml).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" }
      ]
    }
  ]
};
