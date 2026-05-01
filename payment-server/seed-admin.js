// Chạy 1 lần để tạo tài khoản admin mặc định
// node seed-admin.js
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");
const User     = require("./models/User");

const ADMIN_EMAIL    = "admin@pizza.com";
const ADMIN_PASSWORD = "admin123";

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  const existing = await User.findOne({ email: ADMIN_EMAIL });
  if (existing) {
    // Đảm bảo role đúng
    await User.updateOne({ email: ADMIN_EMAIL }, { $set: { role: "admin" } });
    console.log(`Admin đã tồn tại — role đã set thành "admin": ${ADMIN_EMAIL}`);
  } else {
    const hashed = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await User.create({ email: ADMIN_EMAIL, password: hashed, role: "admin" });
    console.log(`Tạo admin thành công!`);
  }

  console.log(`  Email   : ${ADMIN_EMAIL}`);
  console.log(`  Password: ${ADMIN_PASSWORD}`);
  console.log(`  Role    : admin`);
  await mongoose.disconnect();
}

seed().catch(console.error);
