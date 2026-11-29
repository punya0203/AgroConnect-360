"use strict";
// Server-side validators for auth. Each returns an error message, or "" when valid.

const EMAIL_RE =
  /^(?!\.)(?!.*\.\.)[A-Za-z0-9._%+'-]+(?<!\.)@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;
const NAME_RE = /^\p{L}[\p{L}\p{M}.'\- ]*$/u;

function validateName(value) {
  if (typeof value !== "string") return "Full name is required.";
  const v = value.trim().replace(/\s+/g, " ");
  if (!v) return "Full name is required.";
  if (/\d/.test(v)) return "Name cannot contain numbers.";
  if (!NAME_RE.test(v)) return "Name can only contain letters, spaces, and . ' -";
  if (v.length < 2) return "Name must be at least 2 characters.";
  if (v.length > 50) return "Name must be 50 characters or fewer.";
  return "";
}

function validateEmail(value) {
  if (typeof value !== "string") return "Email address is required.";
  const v = value.trim();
  if (!v) return "Email address is required.";
  if (/^\d+$/.test(v)) return "Enter a valid email address, not just numbers.";
  if (v.length > 254 || !EMAIL_RE.test(v)) {
    return "Please provide a valid email address.";
  }
  return "";
}

function validateNewPassword(value) {
  if (typeof value !== "string" || !value) return "Password is required.";
  if (value.length < 8) return "Password must be at least 8 characters long.";
  if (value.length > 64) return "Password must be 64 characters or fewer.";
  if (/\s/.test(value)) return "Password cannot contain spaces.";
  if (!/[A-Za-z]/.test(value)) return "Password must include at least one letter.";
  if (!/\d/.test(value)) return "Password must include at least one number.";
  return "";
}

module.exports = { validateName, validateEmail, validateNewPassword };
