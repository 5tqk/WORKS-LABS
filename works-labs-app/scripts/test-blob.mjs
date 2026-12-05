import { put, del } from "@vercel/blob";

// Load env from .env.local manually
import { readFileSync } from "fs";
const envLocal = readFileSync(".env.local", "utf8");
for (const line of envLocal.split("\n")) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^"|"$/g, "");
}

console.log("Token present:", !!process.env.BLOB_READ_WRITE_TOKEN);

try {
  const blob = await put("test/hello.txt", "WORKS LABS blob test — file upload works!", {
    access: "public",
    contentType: "text/plain",
  });
  console.log("✅ Upload SUCCESS:", blob.url);

  // cleanup
  await del(blob.url);
  console.log("✅ Cleanup done");
} catch (err) {
  console.error("❌ Upload failed:", err.message);
}
