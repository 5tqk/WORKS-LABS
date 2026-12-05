import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

type Params = { params: Promise<{ licenseId: string }> };

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { licenseId } = await params;

    // Fetch license — verify it belongs to this user and is ACTIVE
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

    // Authorization: license must belong to the requesting user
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
          ip: req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? null,
          userAgent: req.headers.get("user-agent") ?? null,
        },
      }),
    ]);

    // TODO Phase 2: generate a real signed URL from Vercel Blob / Cloudflare R2
    // For now: redirect to fileKey if it is already a URL, else return 501
    if (license.product.fileKey.startsWith("http")) {
      return NextResponse.redirect(license.product.fileKey);
    }

    return NextResponse.json(
      { error: "File storage not configured yet." },
      { status: 501 }
    );
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
