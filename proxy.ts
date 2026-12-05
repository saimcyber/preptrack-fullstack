import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "./auth.config";

// the proxy only reads the login cookie (JWT), it does not touch the database
const { auth } = NextAuth(authConfig);

function dashboardFor(role: string) {
  if (role === "ADMIN") return "/admin";
  if (role === "INTERVIEWER") return "/interviewer";
  return "/dashboard";
}

export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  const user = req.auth?.user;

  const isAuthPage = pathname === "/login" || pathname === "/register";

  // 1. logged in users do not need the login / register pages
  if (isAuthPage) {
    if (user) {
      return NextResponse.redirect(new URL(dashboardFor(user.role), req.url));
    }
    return NextResponse.next();
  }

  // 2. every other matched page needs a login
  if (!user) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  // 3. role checks
  if (pathname.startsWith("/admin") && user.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/forbidden", req.url));
  }
  if (pathname.startsWith("/interviewer") && user.role !== "INTERVIEWER") {
    return NextResponse.redirect(new URL("/forbidden", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/interviewer/:path*",
    "/mock-interview",
    "/login",
    "/register",
  ],
};
