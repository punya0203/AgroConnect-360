import { useState } from "react";
import { API_URL } from "../config/api";

/**
 * Shown on an empty dashboard. New accounts start with no crops / orders, so
 * this lets the user fill the account with clearly-labelled sample data (and
 * remove it again later) instead of staring at zeros.
 */
export default function SampleDataBanner({ kind }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const load = async () => {
    setBusy(true);
    setMsg("");
    try {
      const token = localStorage.getItem("agroconnect_token");
      const r = await fetch(`${API_URL}/api/profile/sample-data`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const d = await r.json();
      if (r.status === 201) { window.location.reload(); return; }
      setMsg(d.message || "Could not add sample data.");
    } catch {
      setMsg("Could not reach the server.");
    } finally {
      setBusy(false);
    }
  };

  const text = kind === "farmer"
    ? "Your farm is empty. Add a few sample crops and orders to explore the dashboard, or add your own crop."
    : "You have no orders yet. Add a few sample orders to explore the dashboard, or start shopping.";

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap",
      padding: "14px 18px", marginBottom: 20, borderRadius: 14,
      background: "#f0f9ff", border: "1px solid #bae6fd", color: "#0c4a6e",
      fontFamily: "'Inter', sans-serif", fontSize: 13.5,
    }}>
      <span style={{ flex: 1, minWidth: 220 }}>{msg || text}</span>
      <button
        onClick={load}
        disabled={busy}
        style={{
          padding: "9px 16px", borderRadius: 10, border: "none", cursor: busy ? "default" : "pointer",
          background: "#0284c7", color: "#fff", fontWeight: 700, fontSize: 13,
        }}
      >
        {busy ? "Adding…" : "Load sample data"}
      </button>
    </div>
  );
}
