# 🗄️ WORKS LABS — Database Schema

---

## Schéma Prisma

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ─────────────────────────────────────────
// USERS
// ─────────────────────────────────────────

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  emailVerified DateTime?
  name          String?
  image         String?
  passwordHash  String?   // null si OAuth
  role          Role      @default(USER)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  accounts  Account[]
  sessions  Session[]
  orders    Order[]
  licenses  License[]

  @@index([email])
}

enum Role {
  USER
  ADMIN
}

// Auth.js tables
model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
}

// ─────────────────────────────────────────
// PRODUCTS
// ─────────────────────────────────────────

model Product {
  id          String        @id @default(cuid())
  slug        String        @unique  // pour SEO: /products/fivem-police-script
  name        String
  description String        @db.Text
  price       Decimal       @db.Decimal(10, 2)  // JAMAIS Float pour les prix
  category    Category
  type        ProductType
  status      ProductStatus @default(DRAFT)
  
  // Fichier du produit
  fileKey     String?       // clé dans le storage (Vercel Blob / R2)
  fileName    String?       // nom original du fichier
  fileSize    Int?          // taille en bytes
  
  // Media
  thumbnail   String?       // URL thumbnail
  screenshots String[]      // URLs screenshots
  
  // Metadata
  version     String?
  tags        String[]
  
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt

  orderItems  OrderItem[]
  licenses    License[]

  @@index([slug])
  @@index([category])
  @@index([status])
}

enum Category {
  GAME_SCRIPT
  BOT
  MOD
  DIGITAL_ASSET
}

enum ProductType {
  DOWNLOAD          // fichier téléchargeable
  LICENSE_KEY       // clé d'activation
  DOWNLOAD_AND_KEY  // les deux
}

enum ProductStatus {
  DRAFT
  PUBLISHED
  ARCHIVED
}

// ─────────────────────────────────────────
// ORDERS
// ─────────────────────────────────────────

model Order {
  id              String      @id @default(cuid())
  userId          String
  status          OrderStatus @default(PENDING)
  
  // Prix snapshot au moment de l'achat (IMPORTANT: immuable)
  totalAmount     Decimal     @db.Decimal(10, 2)
  currency        String      @default("MAD")
  
  // Payment
  paymentProvider String?     // "cmi", "paydunya", etc.
  paymentRef      String?     // référence chez le provider
  paidAt          DateTime?
  
  createdAt       DateTime    @default(now())
  updatedAt       DateTime    @updatedAt

  user       User        @relation(fields: [userId], references: [id])
  items      OrderItem[]
  licenses   License[]

  @@index([userId])
  @@index([status])
  @@index([paymentRef])
}

enum OrderStatus {
  PENDING     // en attente de paiement
  COMPLETED   // payé + livré
  FAILED      // paiement échoué
  REFUNDED    // remboursé
}

model OrderItem {
  id        String  @id @default(cuid())
  orderId   String
  productId String
  
  // Snapshot prix (IMPORTANT: copie du prix au moment d'achat)
  price     Decimal @db.Decimal(10, 2)
  quantity  Int     @default(1)

  order   Order   @relation(fields: [orderId], references: [id])
  product Product @relation(fields: [productId], references: [id])
}

// ─────────────────────────────────────────
// LICENSES
// ─────────────────────────────────────────

model License {
  id          String        @id @default(cuid())
  userId      String
  productId   String
  orderId     String
  
  key         String        @unique  // ex: WLAB-XXXX-XXXX-XXXX
  status      LicenseStatus @default(ACTIVE)
  
  // Download tracking
  downloadCount    Int       @default(0)
  maxDownloads     Int       @default(5)  // limite de téléchargements
  lastDownloadedAt DateTime?
  
  expiresAt   DateTime?     // null = lifetime
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt

  user    User    @relation(fields: [userId], references: [id])
  product Product @relation(fields: [productId], references: [id])
  order   Order   @relation(fields: [orderId], references: [id])
  downloads Download[]

  @@index([userId])
  @@index([key])
  @@index([status])
}

enum LicenseStatus {
  ACTIVE
  EXPIRED
  REVOKED
}

// ─────────────────────────────────────────
// DOWNLOADS
// ─────────────────────────────────────────

model Download {
  id         String   @id @default(cuid())
  licenseId  String
  ip         String?  // pour audit
  userAgent  String?  // pour audit
  createdAt  DateTime @default(now())

  license License @relation(fields: [licenseId], references: [id])

  @@index([licenseId])
}

// ─────────────────────────────────────────
// AUDIT LOGS
// ─────────────────────────────────────────

model AuditLog {
  id        String   @id @default(cuid())
  userId    String?
  action    String   // ex: "ORDER_COMPLETED", "LICENSE_REVOKED"
  resource  String   // ex: "Order", "License"
  resourceId String?
  metadata  Json?    // données supplémentaires
  ip        String?
  createdAt DateTime @default(now())

  @@index([userId])
  @@index([action])
  @@index([createdAt])
}
```

---

## Règles Importantes sur les Données

| Règle | Explication |
|-------|-------------|
| `Decimal` pour les prix | Jamais `Float` — problèmes de précision |
| `OrderItem.price` = snapshot | Copie du prix au moment d'achat, immuable |
| `Order` immuable après COMPLETED | Jamais modifier un order payé |
| `License.key` unique | Généré côté serveur uniquement |
| `fileKey` ≠ URL publique | Les fichiers ne sont jamais exposés directement |
| `AuditLog` append-only | Jamais modifier ou supprimer les logs |

---

## Index Strategy

| Index | Pourquoi |
|-------|---------|
| `User.email` | Login rapide |
| `Product.slug` | Lookup page produit |
| `Product.category` | Filtres catalogue |
| `Order.userId` | Dashboard user |
| `Order.paymentRef` | Lookup webhook |
| `License.userId` | Dashboard user |
| `License.key` | Validation licence |
| `AuditLog.createdAt` | Requêtes par date |
