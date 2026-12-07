"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  id:       string;
  status:   string;
  hasHwid:  boolean;
};

export default function LicenseActionsRow({ id, status, hasHwid }: Props) {
  const router  = useRouter();
  const [busy,  setBusy]  = useState(false);

  async function patch(data: Record<string, unknown>) {
    setBusy(true);
    try {
      await fetch(`/api/admin/licenses/${id}`, {
        method:  "PATCH",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(data),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center justify-end gap-2 flex-wrap">
      {/* Reset HWID */}
      {hasHwid && status === "ACTIVE" && (
        <button
          disabled={busy}
          onClick={() => {
            if (confirm("Reset HWID? Client can activate on a new device.")) {
              patch({ hwid: null });
            }
          }}
          className="text-xs text-yellow-400 hover:text-yellow-300 transition-colors disabled:opacity-50"
          title="Reset HWID lock"
        >
          Reset HWID
        </button>
      )}

      {/* Revoke */}
      {status === "ACTIVE" && (
        <button
          disabled={busy}
          onClick={() => {
            if (confirm("Revoke this license? Client will lose access.")) {
              patch({ status: "REVOKED" });
            }
          }}
          className="text-xs text-red-400 hover:text-red-300 transition-colors disabled:opacity-50"
        >
          Revoke
        </button>
      )}

      {/* Re-activate (from REVOKED) */}
      {status === "REVOKED" && (
        <button
          disabled={busy}
          onClick={() => patch({ status: "ACTIVE" })}
          className="text-xs text-green-400 hover:text-green-300 transition-colors disabled:opacity-50"
        >
          Re-activate
        </button>
      )}
    </div>
  );
}
