import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-guard";
import { z } from "zod";

type Params = { params: Promise<{ id: string }> };

const patchSchema = z.object({
  name:        z.string().min(2).max(120).optional(),
  slug:        z.string().min(2).max(120).regex(/^[a-z0-9-]+$/).optional(),
  description: z.string().min(10).optional(),
  price:       z.string().regex(/^\d+(\.\d{1,2})?$/).optional(),
  category:    z.enum(["GAME_SCRIPT", "BOT", "MOD", "DIGITAL_ASSET"]).optional(),
  type:        z.enum(["DOWNLOAD", "LICENSE_KEY", "DOWNLOAD_AND_KEY"]).optional(),
  status:      z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  version:     z.string().max(32).nullable().optional(),
  tags:        z.array(z.string()).optional(),
  thumbnail:   z.string().url().nullable().optional(),
});

// GET /api/admin/products/[id]
export async function GET(_req: NextRequest, { params }: Params) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  const { id } = await params;
  const product = await db.product.findUnique({ where: { id } });
  if (!product) {
    return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ success: true, data: product });
}

// PATCH /api/admin/products/[id]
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

    // If slug is changing, check uniqueness
    if (parsed.data.slug) {
      const conflict = await db.product.findFirst({
        where: { slug: parsed.data.slug, NOT: { id } },
      });
      if (conflict) {
        return NextResponse.json(
          { success: false, error: "Slug already in use by another product" },
          { status: 409 }
        );
      }
    }

    const product = await db.product.update({
      where: { id },
      data:  parsed.data,
      select: { id: true, slug: true },
    });

    return NextResponse.json({ success: true, data: product });
  } catch {
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

// DELETE /api/admin/products/[id]  → soft-delete (ARCHIVED)
export async function DELETE(_req: NextRequest, { params }: Params) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  const { id } = await params;

  try {
    await db.product.update({ where: { id }, data: { status: "ARCHIVED" } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
