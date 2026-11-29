/**
 * seed_demo_data.js
 * ─────────────────────────────────────────────────────────────
 * Adds demo data for the three active roles:
 *
 *   FARMER  → 25 crop listings + incoming orders, notifications, input orders
 *   BUYER   → orders, subscriptions, notifications, disputes
 *   ADMIN   → extra users / farmers / buyers, orders, disputes, audit logs
 *             and broadcast history so every admin page has data
 *
 * Usage:
 *   cd backend
 *   node seed_demo_data.js
 *
 * Safe to re-run: it removes the data it created earlier (only for the
 * demo accounts listed below) and inserts it again.
 *
 * Demo logins (printed again at the end):
 *   Farmer : demofarm@agroconnect.com   / Farmer@123
 *   Buyer  : buyer@agroconnect.com      / Buyer@123
 *   Admin  : admin@agroconnect.com      / Admin@123
 * ─────────────────────────────────────────────────────────────
 */

const dns = require("node:dns");
dns.setDefaultResultOrder("ipv4first");

const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");
const dotenv   = require("dotenv");

dotenv.config();

const User         = require("./models/User");
const Crop         = require("./models/Crop");
const Order        = require("./models/Order");
const InputOrder   = require("./models/InputOrder");
const Notification = require("./models/Notification");
const Dispute      = require("./models/Dispute");
const AuditLog     = require("./models/AuditLog");
const Subscription = require("./models/Subscription");

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (n) => new Date(Date.now() - n * DAY);
const daysFromNow = (n) => new Date(Date.now() + n * DAY);

/* ───────────────────────── ACCOUNTS ───────────────────────── */

const FARMER_EMAIL = "demofarm@agroconnect.com";
const BUYER_EMAIL  = "buyer@agroconnect.com";
const ADMIN_EMAIL  = "admin@agroconnect.com";

const FARMER_PASSWORD = "Farmer@123";
const BUYER_PASSWORD  = "Buyer@123";
const ADMIN_PASSWORD  = "Admin@123";

const EXTRA_FARMERS = [
  { name: "Ramesh Gowda",   email: "ramesh.gowda@demo.agroconnect.in",   phone: "9845011001", district: "Mandya",        location: "Mandya, Karnataka",        farmName: "Gowda Agro Farm",     farmArea: 6,  soilType: "Red Soil",   irrigation: "Available", waterSource: "Canal" },
  { name: "Lakshmi Devi",   email: "lakshmi.devi@demo.agroconnect.in",   phone: "9845011002", district: "Hassan",        location: "Hassan, Karnataka",        farmName: "Devi Organic Farm",   farmArea: 4,  soilType: "Loamy",      irrigation: "Available", waterSource: "Borewell" },
  { name: "Basavaraj Patil",email: "basavaraj.patil@demo.agroconnect.in",phone: "9845011003", district: "Belagavi",      location: "Belagavi, Karnataka",      farmName: "Patil Farms",         farmArea: 12, soilType: "Black Soil", irrigation: "Limited",   waterSource: "Borewell" },
  { name: "Suresh Naik",    email: "suresh.naik@demo.agroconnect.in",    phone: "9845011004", district: "Chikkamagaluru",location: "Chikkamagaluru, Karnataka",farmName: "Naik Coffee Estate",  farmArea: 9,  soilType: "Loamy",      irrigation: "Rainfed",   waterSource: "Rainwater" },
  { name: "Meena Kumari",   email: "meena.kumari@demo.agroconnect.in",   phone: "9845011005", district: "Tumakuru",      location: "Tumakuru, Karnataka",      farmName: "Kumari Greens",       farmArea: 3,  soilType: "Red Soil",   irrigation: "Limited",   waterSource: "Borewell", approvalStatus: "pending" },
];

const EXTRA_BUYERS = [
  { name: "Anita Sharma",   email: "anita.sharma@demo.agroconnect.in",   phone: "9900022001", city: "Bengaluru", pincode: "560034", address: "12, 4th Cross, Koramangala" },
  { name: "Vikram Rao",     email: "vikram.rao@demo.agroconnect.in",     phone: "9900022002", city: "Mysuru",    pincode: "570001", address: "45, Vijayanagar 2nd Stage" },
  { name: "Fatima Khan",    email: "fatima.khan@demo.agroconnect.in",    phone: "9900022003", city: "Hubballi",  pincode: "580020", address: "8, Keshwapur Main Road" },
  { name: "Karthik Reddy",  email: "karthik.reddy@demo.agroconnect.in",  phone: "9900022004", city: "Bengaluru", pincode: "560068", address: "221, HSR Layout, Sector 2" },
  { name: "Priya Nair",     email: "priya.nair@demo.agroconnect.in",     phone: "9900022005", city: "Mangaluru", pincode: "575001", address: "7, Hampankatta Circle" },
];

/* ─────────────── 25 CROPS FOR THE DEMO FARMER ─────────────── */

const IMG = {
  tomato:      "https://images.unsplash.com/photo-1607305387299-a3d9611cd469?w=400",
  rice:        "https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=400",
  spinach:     "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400",
  mango:       "https://images.unsplash.com/photo-1553279768-865429fa0078?w=400",
  onion:       "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=400",
  wheat:       "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400",
  turmeric:    "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400",
  banana:      "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400",
  potato:      "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400",
  chilli:      "https://images.unsplash.com/photo-1588167056547-c183313da4ef?w=400",
  coriander:   "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400",
  sugarcane:   "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400",
  pepper:      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400",
  pomegranate: "https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=400",
  okra:        "https://images.unsplash.com/photo-1627735557303-6dfe7b9bc76b?w=400",
};

// status → lifecycleStage
const STAGE = { growing: "growing", ready: "harvest_ready", listed: "listed", sold: "sold" };

const FARMER_CROPS = [
  // ── Listed (available to buyers) ──
  { name: "Fresh Tomatoes",       category: "vegetables", price: 28,   quantity: 500, unit: "kg",      location: "Kolar, Karnataka",           status: "listed",  img: IMG.tomato,      description: "Grade A red hybrid tomatoes, freshly harvested. Firm and ideal for cooking." },
  { name: "Red Onions",           category: "vegetables", price: 24,   quantity: 800, unit: "kg",      location: "Chitradurga, Karnataka",     status: "listed",  img: IMG.onion,       description: "Medium-sized red onions with strong flavour and long shelf life." },
  { name: "Potatoes",             category: "vegetables", price: 2200, quantity: 12,  unit: "quintal", location: "Hassan, Karnataka",          status: "listed",  img: IMG.potato,      description: "Kufri Jyoti variety. Clean, well graded, ideal for chips and curries." },
  { name: "Carrots",              category: "vegetables", price: 38,   quantity: 300, unit: "kg",      location: "Ooty Road, Mysuru",          status: "listed",  img: "",              description: "Sweet, crunchy orange carrots grown in cool-weather soil." },
  { name: "Cabbage",              category: "vegetables", price: 18,   quantity: 450, unit: "kg",      location: "Doddaballapura, Karnataka",  status: "listed",  img: "",              description: "Compact green cabbage heads, pesticide-residue tested." },
  { name: "Cauliflower",          category: "vegetables", price: 30,   quantity: 220, unit: "kg",      location: "Chikkaballapura, Karnataka", status: "listed",  img: "",              description: "Snow-white cauliflower curds, harvested early morning." },
  { name: "Brinjal (Eggplant)",   category: "vegetables", price: 32,   quantity: 180, unit: "kg",      location: "Kolar, Karnataka",           status: "listed",  img: "",              description: "Glossy purple brinjal, tender with few seeds." },
  { name: "Organic Spinach",      category: "vegetables", price: 40,   quantity: 80,  unit: "kg",      location: "Mysuru, Karnataka",          status: "listed",  img: IMG.spinach,     description: "Certified organic spinach, pesticide-free and rich in iron." },
  { name: "Okra (Bhindi)",        category: "vegetables", price: 45,   quantity: 120, unit: "kg",      location: "Tumakuru, Karnataka",        status: "listed",  img: IMG.okra,        description: "Tender 8–10 cm pods, harvested daily." },
  { name: "Green Chillies",       category: "spices",     price: 60,   quantity: 90,  unit: "kg",      location: "Ballari, Karnataka",         status: "listed",  img: IMG.chilli,      description: "Medium-spice green chillies, thin-walled and fresh." },
  { name: "Banana (Robusta)",     category: "fruits",     price: 35,   quantity: 600, unit: "kg",      location: "Mandya, Karnataka",          status: "listed",  img: IMG.banana,      description: "Robusta bananas with good shelf life for transport." },
  { name: "Pomegranate (Bhagwa)", category: "fruits",     price: 120,  quantity: 150, unit: "kg",      location: "Bagalkot, Karnataka",        status: "listed",  img: IMG.pomegranate, description: "Large Bhagwa pomegranates with deep red arils." },
  { name: "Mango (Badami)",       category: "fruits",     price: 90,   quantity: 250, unit: "kg",      location: "Ramanagara, Karnataka",      status: "listed",  img: IMG.mango,       description: "Naturally ripened Badami mangoes, sweet and fibre-free." },
  { name: "Grapes (Thompson)",    category: "fruits",     price: 75,   quantity: 200, unit: "kg",      location: "Vijayapura, Karnataka",      status: "listed",  img: "",              description: "Seedless Thompson grapes, sweet and uniform in size." },
  { name: "Sona Masuri Rice",     category: "grains",     price: 52,   quantity: 1500,unit: "kg",      location: "Mandya, Karnataka",          status: "listed",  img: IMG.rice,        description: "Medium-grain Sona Masuri, aged for better cooking quality." },
  { name: "Ragi (Finger Millet)", category: "grains",     price: 3800, quantity: 25,  unit: "quintal", location: "Tumakuru, Karnataka",        status: "listed",  img: "",              description: "Cleaned ragi, high in calcium and fibre." },
  { name: "Toor Dal (Pigeon Pea)",category: "grains",     price: 9500, quantity: 18,  unit: "quintal", location: "Kalaburagi, Karnataka",      status: "listed",  img: "",              description: "Premium Kalaburagi toor, unpolished and protein-rich." },
  { name: "Turmeric (Haldi)",     category: "spices",     price: 180,  quantity: 140, unit: "kg",      location: "Chamarajanagar, Karnataka",  status: "listed",  img: IMG.turmeric,    description: "Polished turmeric fingers with 3.5% curcumin." },
  { name: "Coriander Seeds",      category: "spices",     price: 90,   quantity: 110, unit: "kg",      location: "Gadag, Karnataka",           status: "listed",  img: IMG.coriander,   description: "Bold coriander seeds with high volatile-oil content." },
  // ── Ready to harvest ──
  { name: "Maize (Corn)",         category: "grains",     price: 2100, quantity: 40,  unit: "quintal", location: "Davanagere, Karnataka",      status: "ready",   img: "",              description: "Dry yellow maize, 12% moisture. Ready for harvest." },
  { name: "Wheat (Lokwan)",       category: "grains",     price: 2900, quantity: 30,  unit: "quintal", location: "Dharwad, Karnataka",         status: "ready",   img: IMG.wheat,       description: "Lokwan wheat with good gluten content." },
  // ── Still growing ──
  { name: "Black Pepper",         category: "spices",     price: 520,  quantity: 60,  unit: "kg",      location: "Kodagu, Karnataka",          status: "growing", img: IMG.pepper,      description: "Panniyur-1 pepper vines, berries filling out." },
  { name: "Sugarcane",            category: "other",      price: 3400, quantity: 20,  unit: "ton",     location: "Belagavi, Karnataka",        status: "growing", img: IMG.sugarcane,   description: "Co-86032 sugarcane, 10–11% sucrose expected." },
  // ── Sold out ──
  { name: "Coffee (Arabica Cherry)", category: "other",   price: 420,  quantity: 0,   unit: "kg",      location: "Chikkamagaluru, Karnataka",  status: "sold",    img: "",              description: "Shade-grown Arabica cherry. Entire lot sold this season." },
  { name: "Cardamom (Green)",     category: "spices",     price: 1400, quantity: 0,   unit: "kg",      location: "Sakleshpur, Karnataka",      status: "sold",    img: "",              description: "Bold 7mm green cardamom. Entire lot sold this season." },
];

/* ───── crops owned by the extra farmers (so Admin → Crops looks real) ───── */

const EXTRA_FARMER_CROPS = [
  { owner: 0, name: "Sona Masuri Rice",  category: "grains",     price: 50,   quantity: 2000, unit: "kg",      location: "Mandya, Karnataka",     status: "listed" },
  { owner: 0, name: "Sugarcane",         category: "other",      price: 3300, quantity: 30,   unit: "ton",     location: "Mandya, Karnataka",     status: "growing" },
  { owner: 1, name: "Organic Tomatoes",  category: "vegetables", price: 34,   quantity: 250,  unit: "kg",      location: "Hassan, Karnataka",     status: "listed" },
  { owner: 1, name: "Organic Beans",     category: "vegetables", price: 55,   quantity: 90,   unit: "kg",      location: "Hassan, Karnataka",     status: "listed" },
  { owner: 2, name: "Jowar (Sorghum)",   category: "grains",     price: 3200, quantity: 35,   unit: "quintal", location: "Belagavi, Karnataka",   status: "listed" },
  { owner: 2, name: "Groundnut",         category: "other",      price: 6200, quantity: 22,   unit: "quintal", location: "Belagavi, Karnataka",   status: "ready" },
  { owner: 3, name: "Arabica Coffee",    category: "other",      price: 410,  quantity: 300,  unit: "kg",      location: "Chikkamagaluru, Karnataka", status: "listed" },
  { owner: 3, name: "Black Pepper",      category: "spices",     price: 510,  quantity: 70,   unit: "kg",      location: "Chikkamagaluru, Karnataka", status: "listed" },
];

/* ───────────────────────── HELPERS ───────────────────────── */

async function upsertUser(email, data, plainPassword) {
  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({
      email,
      password: await bcrypt.hash(plainPassword, 10),
      isEmailVerified: true,
      profileCompleted: true,
      isActive: true,
      ...data,
    });
    return { user, created: true };
  }
  // Existing account: fill in missing profile fields only; never overwrite a real password
  const patch = {};
  if (!user.password) patch.password = await bcrypt.hash(plainPassword, 10);
  for (const [k, v] of Object.entries(data)) {
    if (user[k] === undefined || user[k] === null || user[k] === "") patch[k] = v;
  }
  patch.isEmailVerified = true;
  patch.profileCompleted = true;
  if (user.role !== data.role) patch.role = data.role;
  Object.assign(user, patch);
  await user.save();
  return { user, created: false, passwordSet: !!patch.password };
}

function buildOrder({ buyer, address, lines, status, paymentMethod, paymentStatus, createdDaysAgo, notes = "" }) {
  const items = lines.map(({ crop, qty }) => ({
    crop: crop._id,
    farmer: crop.farmer,
    cropName: crop.name,
    quantity: qty,
    unit: crop.unit,
    price: crop.price,
    subtotal: qty * crop.price,
  }));
  const createdAt = daysAgo(createdDaysAgo);
  return {
    buyer: buyer._id,
    items,
    totalAmount: items.reduce((s, i) => s + i.subtotal, 0),
    deliveryAddress: {
      name: buyer.name,
      phone: buyer.phone || "9900000000",
      address: address.address,
      city: address.city,
      state: "Karnataka",
      pincode: address.pincode,
    },
    status,
    paymentStatus,
    paymentMethod,
    notes,
    createdAt,
    updatedAt: createdAt,
  };
}

/* ───────────────────────── MAIN ───────────────────────── */

async function seed({ standalone = true } = {}) {
  try {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI);
      console.log("✅ Connected to MongoDB");
    }

    /* ── 1. Users ───────────────────────────────────────── */
    const farmerRes = await upsertUser(FARMER_EMAIL, {
      name: "Demo Farmer", role: "farmer", phone: "9000000001",
      location: "Mysuru, Karnataka", district: "Mysuru", state: "Karnataka",
      farmName: "Green Valley Farm", farmArea: 8, areaUnit: "Acre",
      soilType: "Loamy", irrigation: "Available", waterSource: "Borewell",
      season: "Current Season", previousCrop: "Ragi", farmingExperience: 12,
    }, FARMER_PASSWORD);

    const buyerRes = await upsertUser(BUYER_EMAIL, {
      name: "Demo Buyer", role: "user", phone: "9000000002",
      location: "Bengaluru, Karnataka", district: "Bengaluru Urban", state: "Karnataka",
    }, BUYER_PASSWORD);

    const adminRes = await upsertUser(ADMIN_EMAIL, {
      name: "Platform Admin", role: "admin", phone: "9000000003",
      location: "Bengaluru, Karnataka", district: "Bengaluru Urban", state: "Karnataka",
    }, ADMIN_PASSWORD);

    const farmer = farmerRes.user;
    const buyer  = buyerRes.user;
    const admin  = adminRes.user;

    const extraFarmers = [];
    for (const f of EXTRA_FARMERS) {
      const { email, ...rest } = f;
      const r = await upsertUser(email, { ...rest, role: "farmer", state: "Karnataka", areaUnit: "Acre" }, "Demo@12345");
      extraFarmers.push(r.user);
    }
    const extraBuyers = [];
    for (const b of EXTRA_BUYERS) {
      const { email, city, pincode, address, ...rest } = b;
      const r = await upsertUser(email, { ...rest, role: "user", location: `${city}, Karnataka`, district: city, state: "Karnataka" }, "Demo@12345");
      r.user._addr = { city, pincode, address };
      extraBuyers.push(r.user);
    }
    buyer._addr = { city: "Bengaluru", pincode: "560001", address: "101, MG Road, Near Trinity Circle" };

    // Make one extra buyer inactive so the admin "Suspended" metrics are populated
    extraBuyers[2].isActive = false;
    await extraBuyers[2].save();

    const allFarmerIds = [farmer._id, ...extraFarmers.map((u) => u._id)];
    const allBuyerIds  = [buyer._id, ...extraBuyers.map((u) => u._id)];
    const allSeededIds = [...allFarmerIds, ...allBuyerIds, admin._id];

    console.log(`✅ Accounts ready (${allSeededIds.length} users)`);

    /* ── 2. Clean previous demo data ───────────────────── */
    const oldCrops = await Crop.find({ farmer: { $in: allFarmerIds } }).select("_id").lean();
    const del = await Promise.all([
      Order.deleteMany({ buyer: { $in: allBuyerIds } }),
      Crop.deleteMany({ farmer: { $in: allFarmerIds } }),
      InputOrder.deleteMany({ farmer: { $in: allFarmerIds } }),
      Notification.deleteMany({ $or: [{ farmer: { $in: allSeededIds } }, { recipient: { $in: allSeededIds } }] }),
      Dispute.deleteMany({ raisedBy: { $in: allSeededIds } }),
      Subscription.deleteMany({ user: { $in: allBuyerIds } }),
      AuditLog.deleteMany({ admin: admin._id }),
    ]);
    console.log(`🗑  Cleared previous demo data (${oldCrops.length} crops, ${del[0].deletedCount} orders)`);

    /* ── 3. Crops ──────────────────────────────────────── */
    const farmerCropDocs = FARMER_CROPS.map(({ img, status, ...c }, i) => ({
      ...c,
      farmer: farmer._id,
      status,
      lifecycleStage: STAGE[status],
      image: { url: "", publicId: "" }, // empty -> the app shows the bundled picture for this crop
      sowingDate:  daysAgo(status === "growing" ? 70 + i : 95 + i),
      harvestDate: status === "growing" ? daysFromNow(35 + i) : status === "ready" ? daysFromNow(3 + (i % 4)) : daysAgo(2 + (i % 12)),
      createdAt:   daysAgo(40 - i),
      updatedAt:   daysAgo(Math.max(0, 20 - i)),
    }));
    const farmerCrops = await Crop.insertMany(farmerCropDocs);

    const extraCropDocs = EXTRA_FARMER_CROPS.map(({ owner, status, ...c }, i) => ({
      ...c,
      farmer: extraFarmers[owner]._id,
      status,
      lifecycleStage: STAGE[status],
      image: { url: "", publicId: "" },
      sowingDate:  daysAgo(90),
      harvestDate: status === "growing" ? daysFromNow(30) : daysAgo(5),
      createdAt:   daysAgo(25 - i),
    }));
    const extraCrops = await Crop.insertMany(extraCropDocs);

    console.log(`✅ Farmer crops inserted: ${farmerCrops.length} (+ ${extraCrops.length} from other farmers)`);

    const byName = (name) => farmerCrops.find((c) => c.name === name);
    const xByName = (name, ownerIdx) => extraCrops.find((c) => c.name === name && String(c.farmer) === String(extraFarmers[ownerIdx]._id));

    /* ── 4. Orders ─────────────────────────────────────── */
    const T = byName("Fresh Tomatoes"), O = byName("Red Onions"), P = byName("Potatoes"),
          CA = byName("Carrots"), SP = byName("Organic Spinach"), OK = byName("Okra (Bhindi)"),
          BA = byName("Banana (Robusta)"), PO = byName("Pomegranate (Bhagwa)"), MA = byName("Mango (Badami)"),
          RI = byName("Sona Masuri Rice"), RA = byName("Ragi (Finger Millet)"), TU = byName("Turmeric (Haldi)"),
          GR = byName("Grapes (Thompson)"), CF = byName("Coffee (Arabica Cherry)"), CD = byName("Cardamom (Green)");

    const orderSpecs = [
      // ── Demo buyer (10 orders, every status) ──
      { buyer, lines: [{ crop: T, qty: 10 }, { crop: O, qty: 5 }],  status: "delivered",  paymentMethod: "razorpay", paymentStatus: "paid",    createdDaysAgo: 28 },
      { buyer, lines: [{ crop: MA, qty: 6 }],                        status: "delivered",  paymentMethod: "upi",      paymentStatus: "paid",    createdDaysAgo: 21 },
      { buyer, lines: [{ crop: RI, qty: 25 }],                       status: "delivered",  paymentMethod: "cod",      paymentStatus: "paid",    createdDaysAgo: 17 },
      { buyer, lines: [{ crop: SP, qty: 3 }, { crop: OK, qty: 2 }],  status: "shipped",    paymentMethod: "razorpay", paymentStatus: "paid",    createdDaysAgo: 4 },
      { buyer, lines: [{ crop: PO, qty: 4 }],                        status: "processing", paymentMethod: "card",     paymentStatus: "paid",    createdDaysAgo: 3 },
      { buyer, lines: [{ crop: BA, qty: 12 }],                       status: "accepted",   paymentMethod: "cod",      paymentStatus: "pending", createdDaysAgo: 2 },
      { buyer, lines: [{ crop: CA, qty: 5 }, { crop: T, qty: 4 }],   status: "pending",    paymentMethod: "cod",      paymentStatus: "pending", createdDaysAgo: 1 },
      { buyer, lines: [{ crop: GR, qty: 3 }],                        status: "pending",    paymentMethod: "upi",      paymentStatus: "pending", createdDaysAgo: 0 },
      { buyer, lines: [{ crop: TU, qty: 2 }],                        status: "cancelled",  paymentMethod: "razorpay", paymentStatus: "refunded",createdDaysAgo: 12 },
      { buyer, lines: [{ crop: O, qty: 20 }],                        status: "rejected",   paymentMethod: "cod",      paymentStatus: "failed",  createdDaysAgo: 9 },

      // ── Other buyers → demo farmer (so farmer Orders/Income/Dashboard have data) ──
      { buyer: extraBuyers[0], lines: [{ crop: T, qty: 15 }, { crop: P, qty: 1 }], status: "delivered",  paymentMethod: "razorpay", paymentStatus: "paid",    createdDaysAgo: 26 },
      { buyer: extraBuyers[0], lines: [{ crop: RA, qty: 2 }],                        status: "delivered",  paymentMethod: "upi",      paymentStatus: "paid",    createdDaysAgo: 14 },
      { buyer: extraBuyers[1], lines: [{ crop: MA, qty: 10 }, { crop: BA, qty: 8 }], status: "delivered",  paymentMethod: "card",     paymentStatus: "paid",    createdDaysAgo: 19 },
      { buyer: extraBuyers[1], lines: [{ crop: O, qty: 30 }],                        status: "shipped",    paymentMethod: "cod",      paymentStatus: "pending", createdDaysAgo: 5 },
      { buyer: extraBuyers[2], lines: [{ crop: CF, qty: 15 }],                       status: "delivered",  paymentMethod: "razorpay", paymentStatus: "paid",    createdDaysAgo: 33 },
      { buyer: extraBuyers[2], lines: [{ crop: CD, qty: 1 }],                        status: "delivered",  paymentMethod: "upi",      paymentStatus: "paid",    createdDaysAgo: 30 },
      { buyer: extraBuyers[3], lines: [{ crop: PO, qty: 8 }, { crop: GR, qty: 5 }],  status: "processing", paymentMethod: "razorpay", paymentStatus: "paid",    createdDaysAgo: 2 },
      { buyer: extraBuyers[3], lines: [{ crop: SP, qty: 4 }],                        status: "pending",    paymentMethod: "cod",      paymentStatus: "pending", createdDaysAgo: 1 },
      { buyer: extraBuyers[4], lines: [{ crop: RI, qty: 50 }],                       status: "accepted",   paymentMethod: "upi",      paymentStatus: "paid",    createdDaysAgo: 3 },
      { buyer: extraBuyers[4], lines: [{ crop: TU, qty: 5 }, { crop: OK, qty: 6 }],  status: "pending",    paymentMethod: "cod",      paymentStatus: "pending", createdDaysAgo: 0 },

      // ── Orders on the other farmers' crops (admin dashboards) ──
      { buyer: extraBuyers[0], lines: [{ crop: xByName("Organic Tomatoes", 1), qty: 8 }],  status: "delivered", paymentMethod: "upi",  paymentStatus: "paid",    createdDaysAgo: 22 },
      { buyer: extraBuyers[1], lines: [{ crop: xByName("Arabica Coffee", 3), qty: 10 }],    status: "shipped",   paymentMethod: "card", paymentStatus: "paid",    createdDaysAgo: 6 },
      { buyer: extraBuyers[3], lines: [{ crop: xByName("Jowar (Sorghum)", 2), qty: 3 }],    status: "pending",   paymentMethod: "cod",  paymentStatus: "pending", createdDaysAgo: 1 },
      { buyer,                 lines: [{ crop: xByName("Black Pepper", 3), qty: 2 }],        status: "delivered", paymentMethod: "razorpay", paymentStatus: "paid", createdDaysAgo: 24 },
    ].map((spec) => buildOrder({ ...spec, address: spec.buyer._addr }));

    const orders = await Order.insertMany(orderSpecs, { timestamps: false });
    console.log(`✅ Orders inserted: ${orders.length}`);

    /* ── 5. Farmer input orders (Buy Inputs) ───────────── */
    await InputOrder.insertMany([
      {
        farmer: farmer._id,
        items: [
          { name: "NPK 19:19:19 Fertiliser", brand: "IFFCO",    qty: 4, price: 950, unit: "25 kg bag", subtotal: 3800 },
          { name: "Neem Oil Pesticide",      brand: "Dhanuka",  qty: 2, price: 420, unit: "1 L",       subtotal: 840 },
        ],
        deliveryFee: 60, totalAmount: 4700,
        delivery: { name: farmer.name, phone: farmer.phone, address: "Green Valley Farm, Hunsur Road", city: "Mysuru" },
        status: "delivered", paymentMethod: "razorpay", paymentStatus: "paid", createdAt: daysAgo(20),
      },
      {
        farmer: farmer._id,
        items: [
          { name: "Hybrid Tomato Seeds", brand: "Syngenta", qty: 5, price: 360, unit: "50 g pack", subtotal: 1800 },
        ],
        deliveryFee: 40, totalAmount: 1840,
        delivery: { name: farmer.name, phone: farmer.phone, address: "Green Valley Farm, Hunsur Road", city: "Mysuru" },
        status: "shipped", paymentMethod: "cod", paymentStatus: "pending", createdAt: daysAgo(3),
      },
      {
        farmer: farmer._id,
        items: [
          { name: "Drip Irrigation Kit", brand: "Jain Irrigation", qty: 1, price: 5200, unit: "kit", subtotal: 5200 },
        ],
        deliveryFee: 0, totalAmount: 5200,
        delivery: { name: farmer.name, phone: farmer.phone, address: "Green Valley Farm, Hunsur Road", city: "Mysuru" },
        status: "confirmed", paymentMethod: "razorpay", paymentStatus: "paid", createdAt: daysAgo(1),
      },
    ]);

    /* ── 6. Notifications ──────────────────────────────── */
    const newOrdersForFarmer = orders.filter((o) => o.items.some((i) => String(i.farmer) === String(farmer._id)) && ["pending", "accepted"].includes(o.status));

    await Notification.insertMany([
      // Farmer
      { farmer: farmer._id, type: "order",   title: "New order received",        message: `You have ${newOrdersForFarmer.length} new order(s) waiting for your response.`, link: "/farmer/orders", isRead: false, createdAt: daysAgo(0) },
      { farmer: farmer._id, type: "market",  title: "Tomato prices rising",       message: "Mandi modal price for tomatoes in Kolar is up 12% this week. Consider listing more stock.", link: "/farmer/price-prediction", isRead: false, createdAt: daysAgo(1) },
      { farmer: farmer._id, type: "weather", title: "Heavy rain expected",        message: "Heavy rainfall predicted in Mysuru over the next 48 hours. Protect harvested produce.", link: "/farmer/weather", isRead: false, createdAt: daysAgo(1) },
      { farmer: farmer._id, type: "harvest", title: "Maize ready for harvest",    message: "Your Maize (Corn) crop is nearing its harvest window. Plan labour and transport.", link: "/farmer/crops", isRead: true,  createdAt: daysAgo(3) },
      { farmer: farmer._id, type: "order",   title: "Order delivered",            message: "Order of Fresh Tomatoes and Red Onions was delivered successfully.", link: "/farmer/orders", isRead: true, createdAt: daysAgo(6) },
      { farmer: farmer._id, type: "plan",    title: "Update your farm profile",   message: "Add your latest sowing details to get better crop recommendations.", link: "/farmer/my-farm", isRead: true, createdAt: daysAgo(9) },
      { farmer: farmer._id, type: "system",  title: "Welcome to AgroConnect 360", message: "Your farmer account is ready. List your first crop to start selling.", link: "/farmer/crops/add", isRead: true, createdAt: daysAgo(30) },

      // Buyer
      { recipient: buyer._id, type: "order",     title: "Order shipped",            message: "Your order with Organic Spinach and Okra is on its way.", link: "/user/orders", isRead: false, createdAt: daysAgo(1) },
      { recipient: buyer._id, type: "order",     title: "Order accepted",           message: "The farmer accepted your Banana (Robusta) order.", link: "/user/orders", isRead: false, createdAt: daysAgo(2) },
      { recipient: buyer._id, type: "market",    title: "Price drop alert",         message: "Mango (Badami) is now ₹90/kg, down from ₹105/kg last week.", link: "/user/browse", isRead: true, createdAt: daysAgo(5) },
      { recipient: buyer._id, type: "system",    title: "Subscription renewed",     message: "Your weekly farm box subscription was renewed successfully.", link: "/user/subscriptions", isRead: true, createdAt: daysAgo(7) },

      // Broadcasts (shown to every demo user)
      ...[farmer, buyer, ...extraFarmers, ...extraBuyers].flatMap((u) => [
        { recipient: u._id, type: "broadcast", title: "Scheduled maintenance",        message: "AgroConnect 360 will be briefly unavailable on Sunday 2:00–3:00 AM for maintenance.", isRead: true,  createdAt: daysAgo(10) },
        { recipient: u._id, type: "broadcast", title: "Festive season delivery times", message: "Deliveries may take 1–2 extra days during the festive season. Thank you for your patience.", isRead: false, createdAt: daysAgo(2) },
      ]),
    ]);

    /* ── 7. Subscriptions (buyer) ──────────────────────── */
    await Subscription.insertMany([
      {
        user: buyer._id, planId: "sub-1", planName: "Weekly Veggie Box", frequency: "Weekly", amount: 499,
        status: "active", items: ["Tomatoes", "Spinach", "Carrots", "Okra", "Cabbage"], farmer: "Demo Farmer",
        currentPeriodStart: daysAgo(5), currentPeriodEnd: daysFromNow(2), nextDelivery: daysFromNow(2), createdAt: daysAgo(35),
      },
      {
        user: buyer._id, planId: "sub-3", planName: "Monthly Pantry Staples", frequency: "Monthly", amount: 1499,
        status: "active", items: ["Sona Masuri Rice", "Ragi", "Toor Dal", "Turmeric"], farmer: "Ramesh Gowda",
        currentPeriodStart: daysAgo(12), currentPeriodEnd: daysFromNow(18), nextDelivery: daysFromNow(18), createdAt: daysAgo(42),
      },
      {
        user: buyer._id, planId: "sub-2", planName: "Bi-Weekly Fruit Basket", frequency: "Bi-Weekly", amount: 899,
        status: "cancelled", items: ["Banana", "Mango", "Pomegranate"], farmer: "Demo Farmer",
        currentPeriodStart: daysAgo(40), currentPeriodEnd: daysAgo(26), nextDelivery: null, createdAt: daysAgo(70),
      },
    ]);

    /* ── 8. Disputes ───────────────────────────────────── */
    const buyerOrders = orders.filter((o) => String(o.buyer) === String(buyer._id));
    const orderOf = (u, st) => orders.find((o) => String(o.buyer) === String(u._id) && o.status === st);

    await Dispute.insertMany([
      { raisedBy: buyer._id,           order: buyerOrders[0]._id, subject: "Some tomatoes were overripe",          description: "About 2 kg of the tomatoes in my delivered order were soft and unusable.", category: "quality",  priority: "medium", status: "open",         createdAt: daysAgo(3) },
      { raisedBy: buyer._id,           order: buyerOrders[8]._id, subject: "Refund not received for cancelled order", description: "I cancelled my turmeric order but the refund has not reached my account yet.", category: "payment",  priority: "high",   status: "under_review", adminNotes: "Checking with the payment gateway.", createdAt: daysAgo(6) },
      { raisedBy: extraBuyers[0]._id,  order: orderOf(extraBuyers[0], "delivered")?._id || null, subject: "Delivered quantity was short", description: "I ordered 15 kg of tomatoes but the package weighed about 13 kg.", category: "quantity", priority: "medium", status: "resolved", resolution: "Farmer agreed to a partial refund of ₹56.", resolvedBy: admin._id, resolvedAt: daysAgo(10), createdAt: daysAgo(16) },
      { raisedBy: extraBuyers[1]._id,  order: orderOf(extraBuyers[1], "shipped")?._id || null,   subject: "Order delayed beyond promised date", description: "My onion order has been in transit for 5 days with no tracking updates.", category: "delivery", priority: "high", status: "open", createdAt: daysAgo(1) },
      { raisedBy: extraBuyers[3]._id,  order: null, subject: "Payment deducted twice",   description: "My card was charged twice while paying for the pomegranate order.", category: "payment", priority: "high", status: "under_review", adminNotes: "Duplicate charge reported to Razorpay.", createdAt: daysAgo(2) },
      { raisedBy: farmer._id,          order: orderOf(extraBuyers[0], "delivered")?._id || null, subject: "Buyer marked delivery incomplete", description: "The buyer claims short delivery but the weighing slip at dispatch showed the full quantity.", category: "quantity", priority: "low", status: "rejected", resolution: "Dispute closed — buyer was compensated separately.", resolvedBy: admin._id, resolvedAt: daysAgo(9), createdAt: daysAgo(14) },
    ]);

    /* ── 9. Admin audit logs + broadcast history ───────── */
    await AuditLog.insertMany([
      { admin: admin._id, action: "user_suspended",       entityType: "user",    entityId: String(extraBuyers[2]._id), description: `Suspended account of ${extraBuyers[2].name}`, metadata: { reason: "Repeated payment failures" }, createdAt: daysAgo(8) },
      { admin: admin._id, action: "user_activated",       entityType: "user",    entityId: String(extraFarmers[1]._id), description: `Re-activated account of ${extraFarmers[1].name}`, metadata: {}, createdAt: daysAgo(12) },
      { admin: admin._id, action: "order_status_changed", entityType: "order",   entityId: String(orders[0]._id), description: 'Order status changed from "shipped" → "delivered"', metadata: { before: { status: "shipped" }, after: { status: "delivered" } }, createdAt: daysAgo(15) },
      { admin: admin._id, action: "order_status_changed", entityType: "order",   entityId: String(orders[9]._id), description: 'Order status changed from "pending" → "rejected"', metadata: { before: { status: "pending" }, after: { status: "rejected" } }, createdAt: daysAgo(9) },
      { admin: admin._id, action: "crop_deleted",         entityType: "crop",    entityId: "",                         description: 'Removed listing "Expired Stock Test Crop" for policy violation', metadata: { reason: "Misleading listing" }, createdAt: daysAgo(11) },
      { admin: admin._id, action: "dispute_resolved",     entityType: "dispute", entityId: "",                         description: "Dispute resolved: partial refund approved", metadata: {}, createdAt: daysAgo(10) },
      { admin: admin._id, action: "dispute_rejected",     entityType: "dispute", entityId: "",                         description: "Dispute rejected: evidence did not support claim", metadata: {}, createdAt: daysAgo(9) },
      { admin: admin._id, action: "dispute_under_review", entityType: "dispute", entityId: "",                         description: "Dispute moved to under review", metadata: {}, createdAt: daysAgo(6) },
      { admin: admin._id, action: "broadcast_sent",       entityType: "broadcast", entityId: "", description: 'Broadcast sent to all users: "Scheduled maintenance"', metadata: { targetRole: "all", recipientCount: allSeededIds.length - 1, title: "Scheduled maintenance", sentAt: daysAgo(10) }, createdAt: daysAgo(10) },
      { admin: admin._id, action: "broadcast_sent",       entityType: "broadcast", entityId: "", description: 'Broadcast sent to farmers: "New mandi price alerts"', metadata: { targetRole: "farmer", recipientCount: allFarmerIds.length, title: "New mandi price alerts", sentAt: daysAgo(5) }, createdAt: daysAgo(5) },
      { admin: admin._id, action: "broadcast_sent",       entityType: "broadcast", entityId: "", description: 'Broadcast sent to all users: "Festive season delivery times"', metadata: { targetRole: "all", recipientCount: allSeededIds.length - 1, title: "Festive season delivery times", sentAt: daysAgo(2) }, createdAt: daysAgo(2) },
    ]);

    /* ── Summary ───────────────────────────────────────── */
    console.log("\n🎉 Demo data seeded!\n");
    console.log(`   Farmer : ${farmerCrops.length} crops, orders, input orders, notifications`);
    console.log(`   Buyer  : ${buyerOrders.length} orders, 3 subscriptions, notifications, disputes`);
    console.log(`   Admin  : ${allSeededIds.length} users, ${farmerCrops.length + extraCrops.length} crops, ${orders.length} orders, 6 disputes, 11 audit logs\n`);
    console.log("   Logins");
    console.log(`   Farmer : ${FARMER_EMAIL}  /  ${farmerRes.created || farmerRes.passwordSet ? FARMER_PASSWORD : "(existing password kept)"}`);
    console.log(`   Buyer  : ${BUYER_EMAIL}  /  ${buyerRes.created || buyerRes.passwordSet ? BUYER_PASSWORD : "(existing password kept)"}`);
    console.log(`   Admin  : ${ADMIN_EMAIL}  /  ${adminRes.created || adminRes.passwordSet ? ADMIN_PASSWORD : "(existing password kept)"}`);
  } catch (err) {
    console.error("❌ Seed failed:", err);
    if (standalone) process.exitCode = 1;
  } finally {
    if (standalone) {
      await mongoose.disconnect();
      process.exit(process.exitCode || 0);
    }
  }
}

// `node seed_demo_data.js` runs it directly; server start-up calls seed({ standalone: false })
if (require.main === module) seed();
module.exports = { seed };
