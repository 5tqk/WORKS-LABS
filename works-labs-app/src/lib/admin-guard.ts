import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

/**
 * Call at the top of every admin API route.
 * Returns { error: NextResponse } if not authorized, or { userId: string } if OK.
 */
export async function requireAdmin(): Promise<
  | { error: NextResponse; userId?: never }
  | { error?: never; userId: string }
> {
  const session = await auth();
  if (!session?.user?.id) {
    return {
      error: NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 }),
    };
  }
  if (session.user.role !== "ADMIN") {
    return {
      error: NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 }),
    };
  }
  return { userId: session.user.id };
}
