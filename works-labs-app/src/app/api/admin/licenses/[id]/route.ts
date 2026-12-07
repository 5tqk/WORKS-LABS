import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-guard";
import { z } from "zod";

type Params = { params: Promise<{ id: string }> };

const patchSchema = z.object({
  status:       z.enum(["ACTIVE", "EXPIRED", "REVOKED"]).optional(),
  maxDownloads: z.number().int().min(1).max(100).optional(),
  note:         z.string().max(200).nullable().optional(),
  hwid:         z.string().nullable().optional(),   // allow admin to reset HWID
  expiresAt:    z.string().datetime().nullable().optional(),
});

// PATCH /api/admin/licenses/[id] — update status / reset HWID / revoke
export async function PATCH(req: NextRequest, { params }: Params) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  const { id } = await params;

  try {
    const body   = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const data: Record<string, unknown> = { ...parsed.data };

    // If admin resets HWID, also clear hwidLockedAt
    if ("hwid" in parsed.data && parsed.data.hwid === null) {
      data.hwidLockedAt = null;
    }

    if (parsed.data.expiresAt !== undefined) {
      data.expiresAt = parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null;
    }

    const license = await db.license.update({
      where: { id },
      data,
      select: { id: true, key: true, status: true, hwid: true, maxDownloads: true },
    });

    return NextResponse.json({ success: true, data: license });
  } catch {
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
