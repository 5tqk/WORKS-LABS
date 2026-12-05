import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-guard";
import { z } from "zod";

const productSchema = z.object({
  name:        z.string().min(2).max(120),
  slug:        z.string().min(2).max(120).regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers and hyphens only"),
  description: z.string().min(10),
  price:       z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid price format"),
  category:    z.enum(["GAME_SCRIPT", "BOT", "MOD", "DIGITAL_ASSET"]),
  type:        z.enum(["DOWNLOAD", "LICENSE_KEY", "DOWNLOAD_AND_KEY"]),
  status:      z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  version:     z.string().max(32).nullable().optional(),
  tags:        z.array(z.string()).default([]),
  thumbnail:   z.string().url().nullable().optional(),
});

// GET /api/admin/products
export async function GET() {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  const products = await db.product.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true, slug: true, name: true, price: true,
      category: true, status: true, thumbnail: true, createdAt: true,
      _count: { select: { orderItems: true } },
    },
  });

  return NextResponse.json({ success: true, data: products });
}

// POST /api/admin/products
export async function POST(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  try {
    const body   = await req.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { price, ...rest } = parsed.data;

    // Slug uniqueness check
    const existing = await db.product.findUnique({ where: { slug: rest.slug } });
    if (existing) {
      return NextResponse.json(
        { success: false, error: "A product with this slug already exists" },
        { status: 409 }
      );
    }

    const product = await db.product.create({
      data: { ...rest, price },
      select: { id: true, slug: true },
    });

    return NextResponse.json({ success: true, data: product }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
