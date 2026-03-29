import { NextResponse } from "next/server";
import type { NextAuthRequest } from "next-auth";

import { auth } from "@/lib/auth";

export default auth((req: NextAuthRequest) => {
  const pathname = req.nextUrl.pathname;
  const isLoggedIn = Boolean(req.auth?.user);
  const isAuthPage = pathname.startsWith("/login") || pathname.startsWith("/forgot-password");
  const isPublicAsset = pathname.startsWith("/_next") || pathname.startsWith("/api/auth") || pathname === "/favicon.ico";

  if (isPublicAsset) {
    return NextResponse.next();
  }

  if (isAuthPage && isLoggedIn) {
    return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
  }

  if (!isLoggedIn && !isAuthPage) {
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
