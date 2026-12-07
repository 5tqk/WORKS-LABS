import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

export const { auth: middleware } = NextAuth(authConfig);

export default middleware;

export const config = {
  // Exclude: Next.js internals, auth API, static files, and public validate endpoint
  matcher: ["/((?!_next|api/auth|api/validate|favicon.ico|.*\\..*).*)"],
};
