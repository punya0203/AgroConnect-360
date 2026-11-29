// Shared form validators for Login & Register.
// Each function returns an error message string, or "" when the value is valid.

const EMAIL_RE =
  /^(?!\.)(?!.*\.\.)[A-Za-z0-9._%+'-]+(?<!\.)@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;
const NAME_RE = /^\p{L}[\p{L}\p{M}.'\- ]*$/u;

export function validateName(value) {
  const v = (value || "").trim().replace(/\s+/g, " ");
  if (!v) return "Full name is required.";
  if (/\d/.test(v)) return "Name cannot contain numbers.";
  if (!NAME_RE.test(v)) return "Name can only contain letters, spaces, and . ' -";
  if (v.length < 2) return "Name must be at least 2 characters.";
  if (v.length > 50) return "Name must be 50 characters or fewer.";
  return "";
}

export function validateEmail(value) {
  const v = (value || "").trim();
  if (!v) return "Email address is required.";
  if (/^\d+$/.test(v)) return "Enter a valid email address, not just numbers.";
  if (v.length > 254 || !EMAIL_RE.test(v)) {
    return "Enter a valid email address (e.g. name@example.com).";
  }
  return "";
}

// Used on Register (strength rules).
export function validateNewPassword(value) {
  const v = value || "";
  if (!v) return "Password is required.";
  if (v.length < 8) return "Password must be at least 8 characters long.";
  if (v.length > 64) return "Password must be 64 characters or fewer.";
  if (/\s/.test(v)) return "Password cannot contain spaces.";
  if (!/[A-Za-z]/.test(v)) return "Password must include at least one letter.";
  if (!/\d/.test(v)) return "Password must include at least one number.";
  return "";
}

export function validateConfirmPassword(password, confirm) {
  if (!confirm) return "Please confirm your password.";
  if (password !== confirm) return "Passwords do not match.";
  return "";
}

// Used on Login (only checks it was entered; strength rules apply at registration).
export function validateLoginPassword(value) {
  if (!value) return "Password is required.";
  return "";
}
