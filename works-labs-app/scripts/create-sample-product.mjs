import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();

try {
  const product = await db.product.create({
    data: {
      name: "FiveM Police Script",
      slug: "fivem-police-script",
      description: `A complete FiveM police script with advanced features for your roleplay server.

Features:
- Advanced dispatch system
- Custom police vehicles configuration
- Handcuff & arrest system
- Evidence locker
- MDT (Mobile Data Terminal)
- Speed radar & spike strips
- Fully configurable via config file
- Optimized — 0.01ms on idle
- ESX & QBCore compatible
- Full documentation included`,
      price: "49.00",
      category: "GAME_SCRIPT",
      type: "DOWNLOAD_AND_KEY",
      status: "PUBLISHED",
      version: "2.1.0",
      tags: ["fivem", "police", "esx", "qbcore", "roleplay", "script"],
      thumbnail: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&auto=format&fit=crop",
      screenshots: [
        "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&auto=format&fit=crop",
      ],
    },
  });
  console.log(`✅ Product created: ${product.name} (slug: ${product.slug})`);
  console.log(`   ID: ${product.id}`);
} finally {
  await db.$disconnect();
}
