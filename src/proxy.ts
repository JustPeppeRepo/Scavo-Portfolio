import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const LOGIN = "/admin/login";

function safeAdminPath(next: string | null): string {
  if (!next || !next.startsWith("/admin") || next.includes("..")) {
    return "/admin";
  }
  return next;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Login sempre raggiungibile: evita loop se il cookie esiste ma la sessione no.
  if (pathname === LOGIN) {
    return NextResponse.next();
  }

  if (!getSessionCookie(request)) {
    if (pathname.startsWith("/api/admin")) {
      return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
    }
    const loginUrl = new URL(LOGIN, request.url);
    loginUrl.searchParams.set("next", safeAdminPath(pathname));
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*"],
};
