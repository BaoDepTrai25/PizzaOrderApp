// Chạy 1 lần để seed thực đơn ban đầu
// node seed-menu.js
require("dotenv").config();
const mongoose = require("mongoose");
const MenuItem = require("./models/MenuItem");

const items = [
  // Burger
  { name: "Cheese Burger",  category: "Burger", price: 59000, oldPrice: 69000, rating: "4.8", isPromo: true,  image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=800&auto=format&fit=crop" },
  { name: "Beef Burger",    category: "Burger", price: 79000, oldPrice: null,  rating: "4.7", isPromo: false, image: "https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=800&auto=format&fit=crop" },
  // Pizza
  { name: "Cheese Pizza",   category: "Pizza",  price: 119000, oldPrice: 129000, rating: "4.9", isPromo: true,  image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=800&auto=format&fit=crop" },
  { name: "Pepperoni Pizza",category: "Pizza",  price: 149000, oldPrice: null,   rating: "4.8", isPromo: false, image: "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?q=80&w=800&auto=format&fit=crop" },
  // Drink
  { name: "Orange Juice",   category: "Drink",  price: 29000, oldPrice: 35000, rating: "4.6", isPromo: true,  image: "https://images.unsplash.com/photo-1600271886742-f049cd5bba3f?q=80&w=800&auto=format&fit=crop" },
  { name: "Chocolate Milk", category: "Drink",  price: 39000, oldPrice: null,  rating: "4.7", isPromo: false, image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?q=80&w=800&auto=format&fit=crop" },
  // Cake
  { name: "Strawberry Cake",category: "Cake",   price: 59000, oldPrice: null,  rating: "4.8", isPromo: false, image: "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?q=80&w=800&auto=format&fit=crop" },
  { name: "Chocolate Cake", category: "Cake",   price: 55000, oldPrice: 69000, rating: "4.9", isPromo: true,  image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=800&auto=format&fit=crop" },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  const count = await MenuItem.countDocuments();
  if (count > 0) {
    console.log(`Đã có ${count} món trong DB — bỏ qua seed.`);
    console.log("Dùng --force để seed lại: node seed-menu.js --force");
    if (!process.argv.includes("--force")) { await mongoose.disconnect(); return; }
    await MenuItem.deleteMany();
    console.log("Đã xoá toàn bộ món cũ.");
  }
  await MenuItem.insertMany(items);
  console.log(`✅ Đã seed ${items.length} món vào DB.`);
  await mongoose.disconnect();
}

seed().catch(console.error);
