import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { uploadProductFile, uploadThumbnail } from "@/lib/storage";
import { db } from "@/lib/db";

/**
 * POST /api/admin/upload
 * Multipart form data:
 *   - file: File          (product file OR thumbnail)
 *   - type: "product" | "thumbnail"
 *   - productId: string   (required for product file — updates DB)
 *   - productSlug: string (used for filename)
 */
export async function POST(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  try {
    const formData   = await req.formData();
    const file       = formData.get("file") as File | null;
    const type       = formData.get("type") as string | null;
    const productId  = formData.get("productId") as string | null;
    const productSlug = formData.get("productSlug") as string | null;

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 });
    }
    if (!type || !["product", "thumbnail"].includes(type)) {
      return NextResponse.json({ success: false, error: "Invalid type" }, { status: 400 });
    }
    if (!productSlug) {
      return NextResponse.json({ success: false, error: "productSlug is required" }, { status: 400 });
    }

    if (type === "thumbnail") {
      const url = await uploadThumbnail(file, productSlug);

      // If productId provided, update DB immediately
      if (productId) {
        await db.product.update({
          where: { id: productId },
          data: { thumbnail: url },
        });
      }

      return NextResponse.json({ success: true, url });
    }

    // type === "product"
    if (!productId) {
      return NextResponse.json({ success: false, error: "productId is required for product upload" }, { status: 400 });
    }

    const result = await uploadProductFile(file, productSlug);

    // Update product in DB
    await db.product.update({
      where: { id: productId },
      data: {
        fileKey:  result.key,
        fileName: file.name,
        fileSize: result.size,
      },
    });

    return NextResponse.json({
      success: true,
      url:      result.url,
      key:      result.key,
      fileName: file.name,
      fileSize: result.size,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
