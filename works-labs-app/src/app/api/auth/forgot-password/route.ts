import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { forgotPasswordSchema } from "@/lib/validations";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      // Still return success to avoid email enumeration
      return NextResponse.json({ success: true });
    }
    const { email } = parsed.data;
    // Check user exists (for future email sending — not exposed to client)
    const user = await db.user.findUnique({ where: { email }, select: { id: true } });
    if (user) {
      // TODO Phase 2: generate reset token, send email via Resend
      console.log(`[forgot-password] Reset requested for user ${user.id}`);
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: true }); // Always succeed to avoid enumeration
  }
}
