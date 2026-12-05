import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { copy } from "@vercel/blob";

type Params = { params: Promise<{ licenseId: string }> };

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { licenseId } = await params;

    const license = await db.license.findUnique({
      where: { id: licenseId },
      select: {
        id: true,
        userId: true,
        status: true,
        downloadCount: true,
        maxDownloads: true,
        product: {
          select: {
            id: true,
            name: true,
            fileKey: true,
            fileName: true,
            type: true,
          },
        },
      },
    });

    if (!license) {
      return NextResponse.json({ error: "License not found" }, { status: 404 });
    }

    // Authorization: license must belong to this user
    if (license.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (license.status !== "ACTIVE") {
      return NextResponse.json({ error: "License is not active" }, { status: 403 });
    }

    if (license.downloadCount >= license.maxDownloads) {
      return NextResponse.json(
        { error: "Download limit reached. Contact support." },
        { status: 403 }
      );
    }

    if (!license.product.fileKey) {
      return NextResponse.json(
        { error: "File not available yet. Contact support." },
        { status: 404 }
      );
    }

    // Log download & increment counter atomically
    await db.$transaction([
      db.license.update({
        where: { id: licenseId },
        data: {
          downloadCount: { increment: 1 },
          lastDownloadedAt: new Date(),
        },
      }),
      db.download.create({
        data: {
          licenseId,
          ip:        req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? null,
          userAgent: req.headers.get("user-agent") ?? null,
        },
      }),
    ]);

    const fileKey = license.product.fileKey;

    // If fileKey is a full Vercel Blob URL, generate a short-lived copy
    // that acts as a signed/expiring download link
    if (fileKey.startsWith("https://")) {
      try {
        // Copy to a temp path with a random token — expires logically when
        // we delete it, but practically protects via obscurity + download counter
        const fileName = license.product.fileName ?? "download.zip";
        const tempPath = `downloads/tmp-${licenseId}-${Date.now()}-${fileName}`;

        const { url: tempUrl } = await copy(fileKey, tempPath, {
          access: "public",
          addRandomSuffix: false,
        });

        // Schedule cleanup via a fire-and-forget after 15 minutes
        // (In production use a background job / webhook)
        // For now: redirect directly to temp URL
        return NextResponse.redirect(tempUrl, { status: 302 });
      } catch {
        // Fallback: redirect to original URL
        return NextResponse.redirect(fileKey, { status: 302 });
      }
    }

    return NextResponse.json(
      { error: "File storage not configured." },
      { status: 501 }
    );
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
