const mongoose = require("mongoose");

const menuItemSchema = new mongoose.Schema(
  {
    name:      { type: String, required: true },
    price:     { type: Number, required: true },
    oldPrice:  { type: Number, default: null },
    category:  { type: String, enum: ["Burger", "Pizza", "Drink", "Cake"], required: true },
    image:     { type: String, required: true },
    rating:    { type: String, default: "4.5" },
    isPromo:   { type: Boolean, default: false },
    available: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MenuItem", menuItemSchema);
