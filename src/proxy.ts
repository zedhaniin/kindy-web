import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/auth";

const PROTECTED_PREFIXES = [
  "/home",
  "/check-in",
  "/task",
  "/calendar",
  "/focus",
  "/notes",
  "/wellness",
  "/wallet",
  "/settings",
  "/onboarding",
  "/dashboard",
];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasCookie = Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value);

  const isProtected = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  if (isProtected && !hasCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/home/:path*",
    "/check-in/:path*",
    "/task/:path*",
    "/calendar/:path*",
    "/focus/:path*",
    "/notes/:path*",
    "/wellness/:path*",
    "/wallet/:path*",
    "/settings/:path*",
    "/onboarding/:path*",
    "/dashboard/:path*",
  ],
};
