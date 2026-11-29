// Central helpers for the login session (token + cached user)
export const ROLE_HOME = {
  farmer: "/farmer/dashboard",
  user: "/user/dashboard",
  admin: "/admin/dashboard",
};

export const ROLE_LABEL = { farmer: "Farmer", user: "Buyer", admin: "Admin" };

export const getUser = () => {
  try { return JSON.parse(localStorage.getItem("agroconnect_user") || "null"); }
  catch { return null; }
};

export const clearSession = () => {
  ["agroconnect_token", "agroconnect_user", "ac_cart"].forEach((k) => localStorage.removeItem(k));
};

// "Switch account": a full sign-out. Another role needs that account's own password.
export const switchAccount = () => {
  clearSession();
  window.location.assign("/login");
};
