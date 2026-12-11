import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM    = process.env.EMAIL_FROM ?? "noreply@works-labs-app.vercel.app";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://works-labs-app.vercel.app";
const BRAND   = "WTS X GUSTAVO";

export type OrderItem = {
  name: string;
  price: number;
  quantity: number;
};

export type LicenseInfo = {
  key: string;
  productName: string;
};

// ─── Purchase Receipt ──────────────────────────────────────────────────────

export async function sendPurchaseReceipt({
  to,
  customerName,
  orderId,
  items,
  totalAmount,
  licenses,
}: {
  to: string;
  customerName: string;
  orderId: string;
  items: OrderItem[];
  totalAmount: number;
  licenses: LicenseInfo[];
}) {
  const itemsHtml = items
    .map(
      (item) => `
      <tr>
        <td style="padding:8px 0;color:#e5e7eb;font-size:14px;">${item.name}</td>
        <td style="padding:8px 0;color:#e5e7eb;font-size:14px;text-align:center;">×${item.quantity}</td>
        <td style="padding:8px 0;color:#e5e7eb;font-size:14px;text-align:right;">${item.price.toFixed(2)} MAD</td>
      </tr>`
    )
    .join("");

  const licensesHtml =
    licenses.length > 0
      ? `<div style="margin-top:24px;padding:16px;background:#1f2937;border-radius:8px;border:1px solid #374151;">
          <p style="color:#9ca3af;font-size:12px;margin:0 0 12px;">YOUR LICENSE KEYS</p>
          ${licenses
            .map(
              (l) => `
            <div style="margin-bottom:12px;">
              <p style="color:#a5b4fc;font-size:12px;margin:0 0 4px;">${l.productName}</p>
              <code style="display:block;padding:8px 12px;background:#111827;border-radius:6px;color:#818cf8;font-family:monospace;font-size:13px;letter-spacing:2px;border:1px solid #374151;">${l.key}</code>
            </div>`
            )
            .join("")}
        </div>`
      : "";

  const html = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#0f172a;font-family:-apple-system,sans-serif;">
  <div style="max-width:560px;margin:40px auto;padding:0 16px;">

    <div style="text-align:center;margin-bottom:32px;">
      <h1 style="color:#ffffff;font-size:24px;font-weight:700;margin:0;">
        WTS X <span style="color:#e63946;">GUSTAVO</span>
      </h1>
    </div>

    <div style="background:#111827;border:1px solid #1f2937;border-radius:12px;padding:32px;">
      <h2 style="color:#ffffff;font-size:18px;font-weight:600;margin:0 0 8px;">
        Purchase Confirmed ✓
      </h2>
      <p style="color:#9ca3af;font-size:14px;margin:0 0 24px;">
        Hi ${customerName}, thank you for your purchase!
      </p>

      <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
        <thead>
          <tr style="border-bottom:1px solid #1f2937;">
            <th style="padding:8px 0;color:#6b7280;font-size:11px;font-weight:500;text-align:left;text-transform:uppercase;">Product</th>
            <th style="padding:8px 0;color:#6b7280;font-size:11px;font-weight:500;text-align:center;text-transform:uppercase;">Qty</th>
            <th style="padding:8px 0;color:#6b7280;font-size:11px;font-weight:500;text-align:right;text-transform:uppercase;">Price</th>
          </tr>
        </thead>
        <tbody>${itemsHtml}</tbody>
        <tfoot>
          <tr style="border-top:1px solid #1f2937;">
            <td colspan="2" style="padding:12px 0;color:#9ca3af;font-size:13px;font-weight:600;">Total</td>
            <td style="padding:12px 0;color:#e63946;font-size:16px;font-weight:700;text-align:right;">${totalAmount.toFixed(2)} MAD</td>
          </tr>
        </tfoot>
      </table>

      ${licensesHtml}

      <div style="margin-top:24px;text-align:center;">
        <a href="${APP_URL}/dashboard/licenses"
           style="display:inline-block;background:#e63946;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:8px;font-size:14px;font-weight:600;">
          View My Licenses →
        </a>
      </div>

      <p style="color:#4b5563;font-size:12px;text-align:center;margin:24px 0 0;">
        Order ID: ${orderId.slice(-8).toUpperCase()} · 
        <a href="${APP_URL}/dashboard/purchases" style="color:#e63946;text-decoration:none;">View all purchases</a>
      </p>
    </div>

    <p style="color:#374151;font-size:11px;text-align:center;margin-top:24px;">
      WTS X GUSTAVO · Digital Products
    </p>
  </div>
</body>
</html>`;

  try {
    const { data, error } = await resend.emails.send({
      from:    FROM,
      to:      [to],
      subject: `Your purchase is confirmed — WTS X GUSTAVO`,
      html,
    });

    if (error) {
      console.error("[email] sendPurchaseReceipt error:", error);
      return { success: false, error };
    }

    return { success: true, id: data?.id };
  } catch (err) {
    console.error("[email] sendPurchaseReceipt exception:", err);
    return { success: false, error: err };
  }
}

// ─── Password Reset ────────────────────────────────────────────────────────

export async function sendPasswordResetEmail({
  to,
  resetUrl,
}: {
  to: string;
  resetUrl: string;
}) {
  const html = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#0f172a;font-family:-apple-system,sans-serif;">
  <div style="max-width:480px;margin:40px auto;padding:0 16px;">
    <div style="text-align:center;margin-bottom:32px;">
      <h1 style="color:#ffffff;font-size:24px;font-weight:700;margin:0;">
        WTS X <span style="color:#e63946;">GUSTAVO</span>
      </h1>
    </div>
    <div style="background:#111827;border:1px solid #1f2937;border-radius:12px;padding:32px;text-align:center;">
      <h2 style="color:#ffffff;font-size:18px;margin:0 0 8px;">Reset your password</h2>
      <p style="color:#9ca3af;font-size:14px;margin:0 0 24px;">
        Click the button below to reset your password. This link expires in 1 hour.
      </p>
      <a href="${resetUrl}"
         style="display:inline-block;background:#e63946;color:#ffffff;text-decoration:none;padding:12px 32px;border-radius:8px;font-size:14px;font-weight:600;">
        Reset Password
      </a>
      <p style="color:#4b5563;font-size:12px;margin:24px 0 0;">
        If you didn't request this, ignore this email.
      </p>
    </div>
  </div>
</body>
</html>`;

  try {
    const { data, error } = await resend.emails.send({
      from:    FROM,
      to:      [to],
      subject: "Reset your WTS X GUSTAVO password",
      html,
    });
    if (error) return { success: false, error };
    return { success: true, id: data?.id };
  } catch (err) {
    return { success: false, error: err };
  }
}
