/**
 * sampleData.js
 * Optional, user-triggered demo data for a freshly registered account.
 * Everything created here is flagged isSample:true so it can be removed again.
 *
 *  - Farmer : a few sample crops + incoming orders from a sample buyer
 *  - Buyer  : sample orders placed on crops that are already listed
 */
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Crop = require("../models/Crop");
const Order = require("../models/Order");

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (n) => new Date(Date.now() - n * DAY);
const daysFromNow = (n) => new Date(Date.now() + n * DAY);

const SAMPLE_CROPS = [
  { name: "Fresh Tomatoes", category: "vegetables", price: 28, quantity: 500, unit: "kg", status: "listed", description: "Grade A red tomatoes, freshly harvested." },
  { name: "Red Onions", category: "vegetables", price: 24, quantity: 800, unit: "kg", status: "listed", description: "Medium red onions with long shelf life." },
  { name: "Sona Masuri Rice", category: "grains", price: 52, quantity: 1500, unit: "kg", status: "listed", description: "Aged medium-grain Sona Masuri rice." },
  { name: "Banana (Robusta)", category: "fruits", price: 35, quantity: 600, unit: "kg", status: "listed", description: "Robusta bananas with good shelf life." },
  { name: "Turmeric (Haldi)", category: "spices", price: 180, quantity: 140, unit: "kg", status: "listed", description: "Polished turmeric fingers." },
  { name: "Maize (Corn)", category: "grains", price: 2100, quantity: 40, unit: "quintal", status: "ready", description: "Dry yellow maize, ready for harvest." },
  { name: "Black Pepper", category: "spices", price: 520, quantity: 60, unit: "kg", status: "growing", description: "Pepper vines, berries filling out." },
];

const STAGE = { growing: "growing", ready: "harvest_ready", listed: "listed", sold: "sold" };

async function getSampleBuyer() {
  const email = "sample.buyer@demo.agroconnect.in";
  let u = await User.findOne({ email });
  if (!u) {
    // password is random & never shown => this account can't be used to sign in
    u = await User.create({
      email,
      name: "Sample Buyer",
      role: "user",
      phone: "9900000000",
      location: "Bengaluru, Karnataka",
      district: "Bengaluru Urban",
      state: "Karnataka",
      password: await bcrypt.hash(require("crypto").randomBytes(24).toString("hex"), 10),
      isEmailVerified: true,
      profileCompleted: true,
      isActive: true,
    });
  }
  return u;
}

function buildOrder({ buyer, lines, status, paymentMethod, paymentStatus, createdDaysAgo }) {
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
      name: buyer.name || "Buyer",
      phone: buyer.phone || "9900000000",
      address: "101, MG Road",
      city: "Bengaluru",
      state: "Karnataka",
      pincode: "560001",
    },
    status,
    paymentStatus,
    paymentMethod,
    notes: "Sample order",
    isSample: true,
    createdAt,
    updatedAt: createdAt,
  };
}

async function seedFarmer(user) {
  if (await Crop.exists({ farmer: user._id })) {
    return { added: false, message: "You already have crops, so sample data was not added." };
  }
  const where = user.location || [user.district, user.state].filter(Boolean).join(", ") || "Karnataka, India";
  const crops = await Crop.insertMany(
    SAMPLE_CROPS.map((c, i) => ({
      ...c,
      farmer: user._id,
      location: where,
      lifecycleStage: STAGE[c.status],
      image: { url: "", publicId: "" },
      sowingDate: daysAgo(c.status === "growing" ? 70 : 95),
      harvestDate: c.status === "growing" ? daysFromNow(35) : c.status === "ready" ? daysFromNow(4) : daysAgo(3 + i),
      isSample: true,
    }))
  );
  const buyer = await getSampleBuyer();
  const [T, O, R, B, TU] = crops;
  await Order.insertMany([
    buildOrder({ buyer, lines: [{ crop: T, qty: 15 }], status: "delivered", paymentMethod: "upi", paymentStatus: "paid", createdDaysAgo: 20 }),
    buildOrder({ buyer, lines: [{ crop: R, qty: 40 }], status: "delivered", paymentMethod: "razorpay", paymentStatus: "paid", createdDaysAgo: 12 }),
    buildOrder({ buyer, lines: [{ crop: O, qty: 25 }], status: "shipped", paymentMethod: "cod", paymentStatus: "pending", createdDaysAgo: 3 }),
    buildOrder({ buyer, lines: [{ crop: B, qty: 10 }, { crop: TU, qty: 2 }], status: "pending", paymentMethod: "cod", paymentStatus: "pending", createdDaysAgo: 0 }),
  ]);
  return { added: true, message: "Sample crops and orders added to your farmer account." };
}

async function seedBuyer(user) {
  if (await Order.exists({ buyer: user._id })) {
    return { added: false, message: "You already have orders, so sample data was not added." };
  }
  const crops = await Crop.find({ status: { $in: ["listed", "ready"] }, quantity: { $gt: 0 } }).limit(6);
  if (crops.length < 2) {
    return { added: false, message: "No crops are listed on the marketplace yet. Run the seed script or add a farmer with crops first." };
  }
  const [a, b, c, d] = crops;
  const specs = [
    { lines: [{ crop: a, qty: 5 }], status: "delivered", paymentMethod: "upi", paymentStatus: "paid", createdDaysAgo: 18 },
    { lines: [{ crop: b, qty: 3 }, ...(c ? [{ crop: c, qty: 2 }] : [])], status: "delivered", paymentMethod: "razorpay", paymentStatus: "paid", createdDaysAgo: 9 },
    { lines: [{ crop: c || a, qty: 4 }], status: "shipped", paymentMethod: "cod", paymentStatus: "pending", createdDaysAgo: 2 },
    { lines: [{ crop: d || b, qty: 2 }], status: "pending", paymentMethod: "cod", paymentStatus: "pending", createdDaysAgo: 0 },
  ];
  await Order.insertMany(specs.map((s) => buildOrder({ buyer: user, ...s })));
  return { added: true, message: "Sample orders added to your buyer account." };
}

async function addSampleData(user) {
  if (user.role === "farmer") return seedFarmer(user);
  if (user.role === "user") return seedBuyer(user);
  return { added: false, message: "Sample data is only available for Farmer and Buyer accounts." };
}

async function clearSampleData(user) {
  if (user.role === "farmer") {
    const crops = await Crop.find({ farmer: user._id, isSample: true }).select("_id");
    const ids = crops.map((c) => c._id);
    await Order.deleteMany({ isSample: true, "items.crop": { $in: ids } });
    await Crop.deleteMany({ _id: { $in: ids } });
  } else if (user.role === "user") {
    await Order.deleteMany({ buyer: user._id, isSample: true });
  }
  return { message: "Sample data removed." };
}

module.exports = { addSampleData, clearSampleData };
