import { put, del, head } from "@vercel/blob";

const ALLOWED_TYPES = [
  "application/zip",
  "application/x-zip-compressed",
  "application/octet-stream",
  "application/x-rar-compressed",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
];

const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100 MB

export type UploadResult = {
  url: string;
  key: string;
  size: number;
  contentType: string;
};

/**
 * Upload a product file to Vercel Blob.
 * Returns the blob URL and key for storage in DB.
 */
export async function uploadProductFile(
  file: File,
  productSlug: string
): Promise<UploadResult> {
  if (!ALLOWED_TYPES.includes(file.type) && file.type !== "") {
    throw new Error(`File type "${file.type}" is not allowed.`);
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`File exceeds maximum size of 100 MB.`);
  }

  const ext      = file.name.split(".").pop() ?? "zip";
  const filename = `products/${productSlug}-${Date.now()}.${ext}`;

  const blob = await put(filename, file, {
    access: "public",
    contentType: file.type || "application/octet-stream",
  });

  return {
    url:         blob.url,
    key:         blob.pathname,
    size:        file.size,
    contentType: file.type || "application/octet-stream",
  };
}

/**
 * Upload a thumbnail image to Vercel Blob.
 */
export async function uploadThumbnail(
  file: File,
  productSlug: string
): Promise<string> {
  const allowedImages = ["image/png", "image/jpeg", "image/webp", "image/gif"];
  if (!allowedImages.includes(file.type)) {
    throw new Error("Thumbnail must be PNG, JPEG, WebP or GIF.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Thumbnail exceeds maximum size of 5 MB.");
  }

  const ext      = file.type.split("/")[1];
  const filename = `thumbnails/${productSlug}-${Date.now()}.${ext}`;

  const blob = await put(filename, file, {
    access: "public",
    contentType: file.type,
  });

  return blob.url;
}

/**
 * Delete a file from Vercel Blob by URL.
 */
export async function deleteBlob(url: string): Promise<void> {
  try {
    await del(url);
  } catch {
    // Non-fatal — log but don't throw
    console.error(`[storage] Failed to delete blob: ${url}`);
  }
}

/**
 * Check if a blob exists.
 */
export async function blobExists(url: string): Promise<boolean> {
  try {
    await head(url);
    return true;
  } catch {
    return false;
  }
}
