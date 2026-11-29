import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { API_URL } from "../config/api";
import { ROLE_HOME, clearSession } from "../utils/auth";
import { validateEmail, validateLoginPassword } from "../utils/validators";
import {
  Sprout,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

const PORTALS = [
  { id: "farmer", label: "Farmer" },
  { id: "user", label: "Buyer" },
  { id: "admin", label: "Admin" },
];

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [portal, setPortal] = useState(location.state?.portal || "farmer");
  const [email, setEmail] = useState(location.state?.registeredEmail || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState(location.state?.message || "");
  const [fieldErrors, setFieldErrors] = useState({ email: "", password: "" });

  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: validateEmail(value) }));
  };

  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setPassword(value);
    if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: validateLoginPassword(value) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    // Validate before calling the server
    const errs = {
      email: validateEmail(email),
      password: validateLoginPassword(password),
    };
    setFieldErrors(errs);
    if (errs.email || errs.password) return;

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password, role: portal }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to sign in. Please verify your credentials.");
      }

      // Start from a clean session, then store the new one
      clearSession();
      localStorage.setItem("agroconnect_token", data.token);
      localStorage.setItem("agroconnect_user", JSON.stringify(data.user));

      // Role-based dashboard redirection (role always comes from the server)
      navigate(ROLE_HOME[data.user.role] || "/complete-profile", { replace: true });
    } catch (err) {
      // fetch() throws a TypeError when the backend cannot be reached at all
      setError(
        err instanceof TypeError
          ? `Cannot reach the server at ${API_URL}. Start the backend (cd backend && npm run dev) and check backend/.env.`
          : err.message || "An unexpected error occurred."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Space+Grotesk:wght@600;700;800&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .auth-page {
          min-height: 100vh;
          background: #f8fafc;
          display: grid;
          grid-template-columns: 1fr 1fr;
          font-family: 'Inter', sans-serif;
          color: #0f172a;
        }

        /* ── LEFT PANEL ── */
        .auth-left {
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 48px;
          background: linear-gradient(150deg, #14532d 0%, #166534 45%, #16a34a 100%);
          color: #ffffff;
        }
        .auth-left::before,
        .auth-left::after {
          content: "";
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
        }
        .auth-left::before {
          width: 420px; height: 420px;
          top: -140px; right: -140px;
          background: radial-gradient(circle, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 70%);
        }
        .auth-left::after {
          width: 520px; height: 520px;
          bottom: -220px; left: -160px;
          background: radial-gradient(circle, rgba(187,247,208,0.18) 0%, rgba(187,247,208,0) 70%);
        }
        .auth-left > * { position: relative; z-index: 1; }

        .auth-brand {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
        }
        .auth-brand-logo {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background: rgba(255,255,255,0.16);
          border: 1px solid rgba(255,255,255,0.28);
          backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .auth-brand-name {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 20px;
          font-weight: 700;
          color: #ffffff;
        }
        .auth-brand-tag {
          font-size: 11px;
          font-weight: 600;
          color: #bbf7d0;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }

        .auth-hero {
          max-width: 480px;
        }
        .auth-hero-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 72px;
          height: 72px;
          border-radius: 20px;
          margin-bottom: 28px;
          background: rgba(255,255,255,0.14);
          border: 1px solid rgba(255,255,255,0.25);
          box-shadow: 0 12px 32px rgba(0,0,0,0.18);
        }
        .auth-left-heading {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 44px;
          font-weight: 800;
          line-height: 1.15;
          letter-spacing: -0.02em;
          color: #ffffff;
        }
        .auth-left-heading .hl {
          color: #bbf7d0;
        }
        .auth-hero-line {
          width: 64px;
          height: 4px;
          border-radius: 4px;
          margin-top: 24px;
          background: #4ade80;
        }

        /* ── RIGHT PANEL ── */
        .auth-right {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px;
          background: #f8fafc;
        }
        .auth-card {
          width: 100%;
          max-width: 440px;
          padding: 36px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 20px;
          box-shadow: 0 20px 50px rgba(15, 23, 42, 0.08);
        }

        .auth-back {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 500;
          color: #64748b;
          text-decoration: none;
          margin-bottom: 28px;
          transition: color 0.15s ease;
        }
        .auth-back:hover {
          color: #16a34a;
        }

        .auth-card-title {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 28px;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 8px;
        }
        .auth-card-sub {
          font-size: 14px;
          color: #475569;
          line-height: 1.5;
          margin-bottom: 28px;
        }

        .auth-portals {
          display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px;
          padding: 4px; margin-bottom: 20px;
          background: #f1f5f9; border-radius: 12px;
        }
        .auth-portal {
          padding: 9px 0; border: none; border-radius: 9px; cursor: pointer;
          background: transparent; color: #64748b; font: 600 13px 'Inter', sans-serif;
        }
        .auth-portal.active { background: #fff; color: #15803d; box-shadow: 0 1px 3px rgba(0,0,0,0.12); }
        .auth-form {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .auth-label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: #334155;
          margin-bottom: 6px;
        }

        .auth-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }
        .auth-input-icon {
          position: absolute;
          left: 14px;
          color: #94a3b8;
          pointer-events: none;
          display: flex;
          align-items: center;
        }
        .auth-input {
          width: 100%;
          padding: 12px 14px 12px 42px;
          font-size: 14px;
          color: #0f172a;
          background: #ffffff;
          border: 1px solid #cbd5e1;
          border-radius: 10px;
          outline: none;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }
        .auth-input::placeholder {
          color: #94a3b8;
        }
        .auth-input:focus {
          border-color: #16a34a;
          box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.12);
        }
        .auth-input.has-error {
          border-color: #ef4444;
          box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
        }

        .auth-eye-btn {
          position: absolute;
          right: 12px;
          background: none;
          border: none;
          color: #94a3b8;
          cursor: pointer;
          padding: 4px;
          display: flex;
          align-items: center;
          transition: color 0.15s ease;
        }
        .auth-eye-btn:hover {
          color: #475569;
        }

        .auth-field-error {
          margin-top: 6px;
          font-size: 12px;
          color: #dc2626;
          line-height: 1.4;
        }

        .auth-alert-success {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 14px;
          border-radius: 10px;
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          color: #166534;
          font-size: 13px;
          line-height: 1.4;
        }

        .auth-alert-error {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 14px;
          border-radius: 10px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #991b1b;
          font-size: 13px;
          line-height: 1.4;
        }

        .auth-submit {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          padding: 13px;
          font-size: 15px;
          font-weight: 600;
          color: #ffffff;
          background: #16a34a;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          transition: background 0.15s ease, transform 0.05s ease;
          box-shadow: 0 2px 6px rgba(22, 163, 74, 0.25);
        }
        .auth-submit:hover:not(:disabled) {
          background: #15803d;
        }
        .auth-submit:active:not(:disabled) {
          transform: translateY(1px);
        }
        .auth-submit:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .auth-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: #ffffff;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .auth-footer {
          margin-top: 24px;
          padding-top: 20px;
          border-top: 1px solid #e2e8f0;
          text-align: center;
          font-size: 14px;
          color: #475569;
        }
        .auth-footer a {
          color: #16a34a;
          font-weight: 600;
          text-decoration: none;
          margin-left: 4px;
        }
        .auth-footer a:hover {
          text-decoration: underline;
        }

        @media (max-width: 900px) {
          .auth-page { grid-template-columns: 1fr; }
          .auth-left { display: none; }
          .auth-right { padding: 32px 20px; }
        }
      `}</style>

      <div className="auth-page">
        {/* ── LEFT PANEL ── */}
        <div className="auth-left">
          <Link to="/" className="auth-brand">
            <div className="auth-brand-logo">
              <Sprout size={22} color="#ffffff" strokeWidth={2} />
            </div>
            <div>
              <div className="auth-brand-name">AgroConnect 360</div>
              <div className="auth-brand-tag">Smart Agriculture Platform</div>
            </div>
          </Link>

          <div className="auth-hero">
            <div className="auth-hero-badge">
              <Sprout size={34} color="#ffffff" strokeWidth={1.75} />
            </div>
            <h2 className="auth-left-heading">
              Smart Agriculture for <span className="hl">Every Stakeholder</span>
            </h2>
            <div className="auth-hero-line" />
          </div>

          <div />
        </div>

        {/* ── RIGHT PANEL ── */}
        <div className="auth-right">
          <div className="auth-card">

            <h1 className="auth-card-title">Sign In</h1>
            <p className="auth-card-sub">
              Choose how you want to sign in, then enter your email and password.
            </p>

            {successMsg && (
              <div className="auth-alert-success" style={{ marginBottom: 20 }}>
                <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
                <span>{successMsg}</span>
              </div>
            )}

            {error && (
              <div className="auth-alert-error" style={{ marginBottom: 20 }}>
                <AlertTriangle size={16} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            <div className="auth-portals" role="tablist" aria-label="Sign in as">
              {PORTALS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={portal === p.id}
                  className={`auth-portal ${portal === p.id ? "active" : ""}`}
                  onClick={() => { setPortal(p.id); setError(""); }}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div>
                <label className="auth-label" htmlFor="login-email">
                  Email Address
                </label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon">
                    <Mail size={16} />
                  </span>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={handleEmailChange}
                    onBlur={() => setFieldErrors((p) => ({ ...p, email: validateEmail(email) }))}
                    placeholder="name@example.com"
                    className={`auth-input ${error || fieldErrors.email ? "has-error" : ""}`}
                    autoComplete="email"
                    autoFocus
                  />
                </div>
                {fieldErrors.email && <div className="auth-field-error">{fieldErrors.email}</div>}
              </div>

              <div>
                <label className="auth-label" htmlFor="login-password">
                  Password
                </label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon">
                    <Lock size={16} />
                  </span>
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={handlePasswordChange}
                    onBlur={() => setFieldErrors((p) => ({ ...p, password: validateLoginPassword(password) }))}
                    placeholder="Enter your password"
                    className={`auth-input ${error || fieldErrors.password ? "has-error" : ""}`}
                    autoComplete="current-password"
                    style={{ paddingRight: 42 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="auth-eye-btn"
                    title={showPassword ? "Hide password" : "Show password"}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {fieldErrors.password && <div className="auth-field-error">{fieldErrors.password}</div>}
              </div>

              <button
                id="login-btn"
                type="submit"
                className="auth-submit"
                disabled={loading || !email || !password}
              >
                {loading ? (
                  <>
                    <div className="auth-spinner" />
                    Signing in…
                  </>
                ) : (
                  <>
                    Sign In <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <div className="auth-footer">
              {portal === "admin" ? (
                <span>Admin access is by invitation only. There is no admin registration.</span>
              ) : (
                <>
                  Don't have an account?{" "}
                  <Link to="/register" id="login-to-register-link">
                    Register here
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}