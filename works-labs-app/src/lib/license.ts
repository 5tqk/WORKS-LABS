import { randomBytes } from "crypto";
import { db } from "@/lib/db";

/**
 * Generate a unique license key in format: WLAB-XXXX-XXXX-XXXX-XXXX
 * Cryptographically random, uppercase hex.
 */
export function generateLicenseKey(): string {
  const segments = Array.from({ length: 4 }, () =>
    randomBytes(2).toString("hex").toUpperCase()
  );
  return `WLAB-${segments.join("-")}`;
}

/**
 * Create a license record for a completed order item.
 * Guarantees key uniqueness by retrying up to 5 times.
 */
export async function createLicense({
  userId,
  productId,
  orderId,
  maxDownloads = 5,
  expiresAt,
}: {
  userId: string;
  productId: string;
  orderId: string;
  maxDownloads?: number;
  expiresAt?: Date;
}) {
  let attempts = 0;

  while (attempts < 5) {
    const key = generateLicenseKey();

    try {
      const license = await db.license.create({
        data: {
          userId,
          productId,
          orderId,
          key,
          maxDownloads,
          expiresAt: expiresAt ?? null,
          status: "ACTIVE",
        },
        select: {
          id: true,
          key: true,
          status: true,
          product: { select: { name: true, type: true } },
        },
      });

      return license;
    } catch (err: unknown) {
      // P2002 = Prisma unique constraint violation (key collision)
      const isPrismaUniqueError =
        err instanceof Error &&
        "code" in err &&
        (err as { code: string }).code === "P2002";

      if (!isPrismaUniqueError) throw err;
      attempts++;
    }
  }

  throw new Error("Failed to generate a unique license key after 5 attempts.");
}

/**
 * Create licenses for all items in a completed order.
 * Called after payment confirmation.
 */
export async function createLicensesForOrder(orderId: string) {
  const order = await db.order.findUnique({
    where: { id: orderId },
    select: {
      userId: true,
      items: {
        select: {
          productId: true,
          quantity: true,
        },
      },
    },
  });

  if (!order) throw new Error(`Order ${orderId} not found`);

  const licenses = [];

  for (const item of order.items) {
    // One license per unit quantity
    for (let i = 0; i < item.quantity; i++) {
      const license = await createLicense({
        userId:    order.userId,
        productId: item.productId,
        orderId,
      });
      licenses.push(license);
    }
  }

  return licenses;
}
