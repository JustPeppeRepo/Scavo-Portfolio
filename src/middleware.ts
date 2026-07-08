import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export const runtime = "nodejs";

const LOGIN = "/admin/login";

function safeAdminPath(next: string | null): string {
  if (!next || !next.startsWith("/admin") || next.includes("..")) {
    return "/admin";
  }
  return next;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === LOGIN) {
    if (getSessionCookie(request)) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.next();
  }

  if (!getSessionCookie(request)) {
    const loginUrl = new URL(LOGIN, request.url);
    loginUrl.searchParams.set("next", safeAdminPath(pathname));
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
