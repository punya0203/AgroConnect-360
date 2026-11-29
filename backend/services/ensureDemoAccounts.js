/**
 * ensureDemoAccounts.js
 * Makes sure the three demo logins always exist and always work, so the
 * login page never fails just because the seed script was not run.
 *
 *   Farmer : demofarm@agroconnect.com / Farmer@123
 *   Buyer  : buyer@agroconnect.com    / Buyer@123
 *   Admin  : admin@agroconnect.com    / Admin@123
 *
 * Runs on server start. Disabled in production unless SEED_DEMO_ACCOUNTS=true,
 * and can be turned off anywhere with SEED_DEMO_ACCOUNTS=false.
 */
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Crop = require("../models/Crop");

const DEMO_ACCOUNTS = [
  { email: "demofarm@agroconnect.com", password: "Farmer@123", role: "farmer", name: "Demo Farmer", phone: "9000000001", location: "Mysuru, Karnataka", district: "Mysuru", state: "Karnataka" },
  { email: "buyer@agroconnect.com", password: "Buyer@123", role: "user", name: "Demo Buyer", phone: "9000000002", location: "Bengaluru, Karnataka", district: "Bengaluru Urban", state: "Karnataka" },
  { email: "admin@agroconnect.com", password: "Admin@123", role: "admin", name: "Platform Admin", phone: "9000000003", location: "Bengaluru, Karnataka", district: "Bengaluru Urban", state: "Karnataka" },
];

function enabled() {
  const flag = String(process.env.SEED_DEMO_ACCOUNTS || "").toLowerCase();
  if (flag === "false") return false;
  if (flag === "true") return true;
  return process.env.NODE_ENV !== "production";
}

async function ensureDemoAccounts() {
  if (!enabled()) return;
  try {
    for (const { password, ...data } of DEMO_ACCOUNTS) {
      const hash = await bcrypt.hash(password, 10);
      const existing = await User.findOne({ email: data.email });
      if (!existing) {
        await User.create({ ...data, password: hash, isEmailVerified: true, profileCompleted: true, isActive: true });
        console.log(`✅ Demo account created: ${data.email}`);
      } else {
        // Reset to the documented demo credentials so the README logins always work
        existing.password = hash;
        existing.role = data.role;
        existing.isActive = true;
        existing.approvalStatus = "approved";
        existing.isEmailVerified = true;
        existing.profileCompleted = true;
        await existing.save();
      }
    }
    console.log("✅ Demo logins ready (Farmer / Buyer / Admin)");

    // Fill the demo farmer / buyer / admin with real-looking data (crops, orders, ...) the first time.
    // Skipped when the demo farmer already has crops, or when SEED_DEMO_DATA=false.
    if (String(process.env.SEED_DEMO_DATA || "").toLowerCase() !== "false") {
      const farmer = await User.findOne({ email: "demofarm@agroconnect.com" }).select("_id");
      const hasCrops = farmer && (await Crop.exists({ farmer: farmer._id }));
      if (!hasCrops) {
        console.log("🌱 Loading demo data (crops, orders, notifications)…");
        await require("../seed_demo_data").seed({ standalone: false });
      }
    }
  } catch (err) {
    console.error("⚠️  Could not prepare demo accounts:", err.message);
  }
}

module.exports = ensureDemoAccounts;
