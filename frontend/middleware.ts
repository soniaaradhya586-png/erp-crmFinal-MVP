import { NextRequest, NextResponse } from "next/server";

import { SESSION_COOKIE_NAME } from "@/lib/auth-constants";

const protectedPrefixes = ["/setup", "/dashboard", "/billing", "/customers", "/products", "/bills", "/settings"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value);
  const isProtectedRoute = protectedPrefixes.some((prefix) => pathname.startsWith(prefix));

  if (isProtectedRoute && !hasSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("error", "session_required");
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/setup",
    "/dashboard/:path*",
    "/billing/:path*",
    "/customers/:path*",
    "/products/:path*",
    "/bills/:path*",
    "/settings/:path*"
  ]
};
