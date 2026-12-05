import type { NextAuthConfig } from "next-auth";

/**
 * Edge-compatible auth config — no bcrypt, no Prisma, no Node.js-only APIs.
 * Used by middleware only.
 * The full auth config (with PrismaAdapter + bcrypt) lives in auth.ts.
 */
export const authConfig: NextAuthConfig = {
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: { strategy: "jwt" },
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const pathname   = nextUrl.pathname;

      const isAdminRoute     = pathname.startsWith("/admin");
      const isDashboardRoute =
        pathname.startsWith("/dashboard") ||
        pathname.startsWith("/purchases") ||
        pathname.startsWith("/licenses") ||
        pathname.startsWith("/settings");
      const isAuthRoute =
        pathname === "/login" ||
        pathname === "/register" ||
        pathname === "/forgot-password";

      if (isAdminRoute) {
        if (!isLoggedIn) return Response.redirect(new URL("/login", nextUrl));
        if ((auth?.user as { role?: string })?.role !== "ADMIN")
          return Response.redirect(new URL("/dashboard", nextUrl));
        return true;
      }

      if (isDashboardRoute) {
        if (!isLoggedIn) return Response.redirect(new URL("/login", nextUrl));
        return true;
      }

      if (isAuthRoute && isLoggedIn) {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }

      return true;
    },
  },
};
