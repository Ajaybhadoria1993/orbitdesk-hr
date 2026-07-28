import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const cookieName = process.env.NEXT_PUBLIC_SESSION_COOKIE ?? "orbitdesk_session";
  const hasSession = Boolean(request.cookies.get(cookieName)?.value);
  const isProtected = request.nextUrl.pathname.startsWith("/dashboard");

  if (isProtected && !hasSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("returnTo", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (request.nextUrl.pathname === "/login" && hasSession) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
