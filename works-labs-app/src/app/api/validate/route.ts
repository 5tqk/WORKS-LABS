import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { z } from "zod";

const schema = z.object({
  key:  z.string().regex(/^WLAB-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/),
  hwid: z.string().min(8).max(256),
});

/**
 * POST /api/validate
 * Called by the client script/bot on startup to validate license + bind HWID.
 *
 * Response codes:
 *   200 { valid: true,  message: "OK" }
 *   200 { valid: false, message: "reason" }   ← always 200 to avoid client error handling hell
 *
 * Flow:
 *   1. Key not found        → invalid
 *   2. Key REVOKED/EXPIRED  → invalid
 *   3. No HWID locked yet   → bind this HWID, return valid
 *   4. HWID matches         → return valid
 *   5. HWID mismatch        → invalid (license is locked to another device)
 */
export async function POST(req: NextRequest) {
  try {
    const body   = await req.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ valid: false, message: "Invalid request format." });
    }

    const { key, hwid } = parsed.data;

    const license = await db.license.findUnique({
      where: { key },
      select: {
        id:           true,
        status:       true,
        hwid:         true,
        hwidLockedAt: true,
        expiresAt:    true,
        product: { select: { name: true } },
      },
    });

    // Key not found
    if (!license) {
      return NextResponse.json({ valid: false, message: "License key not found." });
    }

    // Status check
    if (license.status === "REVOKED") {
      return NextResponse.json({ valid: false, message: "License has been revoked." });
    }

    if (license.status === "EXPIRED") {
      return NextResponse.json({ valid: false, message: "License has expired." });
    }

    // Expiry date check
    if (license.expiresAt && new Date() > license.expiresAt) {
      await db.license.update({ where: { id: license.id }, data: { status: "EXPIRED" } });
      return NextResponse.json({ valid: false, message: "License has expired." });
    }

    // HWID check
    if (!license.hwid) {
      // First activation — bind HWID
      await db.license.update({
        where: { id: license.id },
        data: {
          hwid:         hwid,
          hwidLockedAt: new Date(),
        },
      });

      return NextResponse.json({
        valid:   true,
        message: "License activated successfully.",
        product: license.product.name,
      });
    }

    if (license.hwid !== hwid) {
      // HWID mismatch — license is locked to another device
      return NextResponse.json({
        valid:   false,
        message: "License is locked to another device. Contact support to reset.",
      });
    }

    // HWID matches — valid
    return NextResponse.json({
      valid:   true,
      message: "License valid.",
      product: license.product.name,
    });

  } catch {
    return NextResponse.json({ valid: false, message: "Server error. Try again later." });
  }
}
