import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-guard";
import { generateLicenseKey } from "@/lib/license";
import { z } from "zod";

const createSchema = z.object({
  productId:    z.string().min(1),
  userId:       z.string().optional(),   // optional — can issue without account
  note:         z.string().max(200).optional(),
  maxDownloads: z.number().int().min(1).max(100).default(1),
  expiresAt:    z.string().datetime().optional(),
});

// GET /api/admin/licenses — list all
export async function GET() {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  const licenses = await db.license.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true, key: true, status: true,
      downloadCount: true, maxDownloads: true,
      hwid: true, hwidLockedAt: true,
      note: true, expiresAt: true, createdAt: true,
      user:    { select: { name: true, email: true } },
      product: { select: { name: true } },
    },
  });

  return NextResponse.json({ success: true, data: licenses });
}

// POST /api/admin/licenses — generate license manually
export async function POST(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  try {
    const body   = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { productId, userId, note, maxDownloads, expiresAt } = parsed.data;

    // Verify product exists
    const product = await db.product.findUnique({
      where: { id: productId },
      select: { id: true, name: true },
    });
    if (!product) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    // If userId provided, verify user exists
    if (userId) {
      const user = await db.user.findUnique({ where: { id: userId } });
      if (!user) {
        return NextResponse.json(
          { success: false, error: "User not found" },
          { status: 404 }
        );
      }
    }

    // Create a manual order record to satisfy the FK constraint
    const order = await db.order.create({
      data: {
        userId:          userId ?? guard.userId,
        status:          "COMPLETED",
        totalAmount:     "0",
        currency:        "MAD",
        paymentProvider: "manual",
        paymentRef:      `MANUAL-${Date.now()}`,
        paidAt:          new Date(),
        items: {
          create: {
            productId,
            price:    "0",
            quantity: 1,
          },
        },
      },
    });

    // Generate unique key (retry on collision)
    let license = null;
    for (let i = 0; i < 5; i++) {
      const key = generateLicenseKey();
      try {
        license = await db.license.create({
          data: {
            userId:       userId ?? guard.userId,
            productId,
            orderId:      order.id,
            key,
            status:       "ACTIVE",
            maxDownloads,
            note:         note ?? null,
            expiresAt:    expiresAt ? new Date(expiresAt) : null,
          },
          select: {
            id: true, key: true, status: true,
            maxDownloads: true, note: true,
            product: { select: { name: true } },
          },
        });
        break;
      } catch (err: unknown) {
        const isUnique = err instanceof Error && "code" in err && (err as { code: string }).code === "P2002";
        if (!isUnique) throw err;
      }
    }

    if (!license) {
      return NextResponse.json(
        { success: false, error: "Failed to generate unique key" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data: license }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
