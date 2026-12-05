/**
 * Usage: node scripts/create-admin.mjs <email> <password> <name>
 * Example: node scripts/create-admin.mjs admin@workslabs.com MyPass123 "Works Labs"
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const [,, email, password, name = "Admin"] = process.argv;

if (!email || !password) {
  console.error("Usage: node scripts/create-admin.mjs <email> <password> [name]");
  process.exit(1);
}

if (password.length < 8) {
  console.error("Password must be at least 8 characters.");
  process.exit(1);
}

const db = new PrismaClient();

try {
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    // If exists, just upgrade to ADMIN
    await db.user.update({
      where: { email },
      data: { role: "ADMIN", emailVerified: new Date() },
    });
    console.log(`✅ User ${email} upgraded to ADMIN.`);
  } else {
    const passwordHash = await bcrypt.hash(password, 12);
    await db.user.create({
      data: {
        email,
        name,
        passwordHash,
        role: "ADMIN",
        emailVerified: new Date(),
      },
    });
    console.log(`✅ Admin account created: ${email}`);
  }
} finally {
  await db.$disconnect();
}
