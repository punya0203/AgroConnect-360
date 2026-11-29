import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { API_URL } from "../config/api";
import { ROLE_HOME, clearSession } from "../utils/auth";

/**
 * Guards a portal. The cached user in localStorage is only a hint: on every
 * mount the token is checked with the server and the REAL role (from the
 * database) is used, so editing localStorage cannot open another portal.
 */
export default function ProtectedRoute({ children, allowedRole }) {
  const token = localStorage.getItem("agroconnect_token");
  const [status, setStatus] = useState(token ? "checking" : "denied");
  const [role, setRole] = useState(null);

  useEffect(() => {
    if (!token) return;
    let alive = true;
    fetch(`${API_URL}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (!alive) return;
        if (!r.ok || !d.user) { clearSession(); setStatus("denied"); return; }
        localStorage.setItem("agroconnect_user", JSON.stringify({
          ...JSON.parse(localStorage.getItem("agroconnect_user") || "{}"),
          ...d.user,
        }));
        setRole(d.user.role);
        setStatus("ok");
      })
      .catch(() => { if (alive) setStatus("offline"); });
    return () => { alive = false; };
  }, [token]);

  if (status === "denied") return <Navigate to="/login" replace />;
  if (status === "checking") {
    return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", fontFamily: "Inter, sans-serif", color: "#64748b" }}>Checking your session…</div>;
  }
  if (status === "offline") {
    return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", fontFamily: "Inter, sans-serif", color: "#64748b" }}>Cannot reach the server. Please check that the backend is running and refresh.</div>;
  }
  if (!role) return <Navigate to="/complete-profile" replace />;
  if (allowedRole && role !== allowedRole) return <Navigate to={ROLE_HOME[role] || "/login"} replace />;
  return children;
}
