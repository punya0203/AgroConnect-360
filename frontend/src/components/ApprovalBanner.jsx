import { useState } from "react";
import { API_URL } from "../config/api";
import { getUser } from "../utils/auth";

/** Shows farmers whether the admin has approved their account yet. Renders nothing once approved. */
export function farmerApprovalStatus() {
  const u = getUser();
  return u?.role === "farmer" ? u.approvalStatus || "approved" : "approved";
}

export default function ApprovalBanner() {
  const [busy, setBusy] = useState(false);
  const user = getUser();
  const status = farmerApprovalStatus();
  if (!user || status === "approved") return null;

  const recheck = async () => {
    setBusy(true);
    try {
      const token = localStorage.getItem("agroconnect_token");
      const r = await fetch(`${API_URL}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
      const d = await r.json();
      if (r.ok && d.user) {
        localStorage.setItem("agroconnect_user", JSON.stringify({ ...user, ...d.user }));
        window.location.reload();
        return;
      }
    } catch { /* ignore */ }
    setBusy(false);
  };

  const rejected = status === "rejected";
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap",
      padding: "14px 18px", marginBottom: 20, borderRadius: 14,
      background: rejected ? "#fef2f2" : "#fffbeb",
      border: `1px solid ${rejected ? "#fecaca" : "#fde68a"}`,
      color: rejected ? "#991b1b" : "#92400e",
      fontFamily: "'Inter', sans-serif", fontSize: 13.5, fontWeight: 600,
    }}>
      <span style={{ flex: 1, minWidth: 240 }}>
        {rejected
          ? `Your farmer account was not approved${user.approvalNote ? `: ${user.approvalNote}` : "."} You cannot add or edit crops.`
          : "Your account is waiting for admin approval. You can look around, but you can add or update crops only after the admin approves you."}
      </span>
      <button onClick={recheck} disabled={busy} style={{
        padding: "8px 14px", borderRadius: 10, border: "none", cursor: "pointer",
        background: rejected ? "#dc2626" : "#d97706", color: "#fff", fontWeight: 700, fontSize: 12.5,
      }}>
        {busy ? "Checking…" : "Check status"}
      </button>
    </div>
  );
}
