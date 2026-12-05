import type { User, Product, Order, License } from "@prisma/client";

// Extended session user type
export type SessionUser = {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  role: string;
};

// Product with order items count
export type ProductWithStats = Product & {
  _count?: {
    orderItems: number;
    licenses: number;
  };
};

// Order with items and products
export type OrderWithItems = Order & {
  items: Array<{
    id: string;
    price: string;
    quantity: number;
    product: Pick<Product, "id" | "name" | "slug" | "thumbnail" | "category">;
  }>;
};

// License with product info
export type LicenseWithProduct = License & {
  product: Pick<Product, "id" | "name" | "slug" | "thumbnail" | "category" | "type">;
};

// API Response wrapper
export type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: string; code?: string };
