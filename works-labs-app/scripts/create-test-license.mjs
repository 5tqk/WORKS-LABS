import { PrismaClient } from "@prisma/client";
import { randomBytes } from "crypto";

// Load env
import { readFileSync } from "fs";
const envLines = readFileSync(".env.local", "utf8").split("\n");
for (const line of envLines) {
  const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.+)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^"|"$/g, "");
}

const db = new PrismaClient();

try {
  // Get user and product
  const user    = await db.user.findFirst({ where: { role: "ADMIN" } });
  const product = await db.product.findFirst({ where: { status: "PUBLISHED" } });

  if (!user)    { console.error("No user found"); process.exit(1); }
  if (!product) { console.error("No published product found"); process.exit(1); }

  console.log(`User: ${user.email}`);
  console.log(`Product: ${product.name}`);

  // Create a test order first
  const order = await db.order.create({
    data: {
      userId:          user.id,
      status:          "COMPLETED",
      totalAmount:     product.price,
      currency:        "MAD",
      paymentProvider: "test",
      paymentRef:      `TEST-${Date.now()}`,
      paidAt:          new Date(),
      items: {
        create: {
          productId: product.id,
          price:     product.price,
          quantity:  1,
        },
      },
    },
  });

  console.log(`Order created: ${order.id}`);

  // Generate license key
  const key = `WLAB-${randomBytes(2).toString("hex").toUpperCase()}-${randomBytes(2).toString("hex").toUpperCase()}-${randomBytes(2).toString("hex").toUpperCase()}-${randomBytes(2).toString("hex").toUpperCase()}`;

  const license = await db.license.create({
    data: {
      userId:       user.id,
      productId:    product.id,
      orderId:      order.id,
      key,
      status:       "ACTIVE",
      maxDownloads: 5,
    },
  });

  console.log(`\n✅ License created:`);
  console.log(`   Key:     ${license.key}`);
  console.log(`   Status:  ${license.status}`);
  console.log(`   Product: ${product.name}`);

} finally {
  await db.$disconnect();
}
