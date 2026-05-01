require("dotenv").config();

const http      = require("http");
const express   = require("express");
const cors      = require("cors");
const helmet    = require("helmet");
const rateLimit = require("express-rate-limit");
const crypto    = require("crypto");
const bcrypt    = require("bcryptjs");
const jwt       = require("jsonwebtoken");
const mongoose  = require("mongoose");
const { Server }              = require("socket.io");
const { body, validationResult } = require("express-validator");

const Order     = require("./models/Order");
const User      = require("./models/User");
const PushToken = require("./models/PushToken");
const MenuItem  = require("./models/MenuItem");
const auth      = require("./middleware/auth");
const isAdmin   = require("./middleware/isAdmin");

/* ── App setup ── */
const app    = express();
const server = http.createServer(app);
const io     = new Server(server, { cors: { origin: "*" } });

app.use(cors({ origin: "*" }));
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: false }));
app.use(express.json());

/* ── Rate limit ── */
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: { error: "Quá nhiều yêu cầu, thử lại sau" } });
app.use(limiter);

/* ── MongoDB ── */
mongoose.connect(process.env.MONGO_URI);
mongoose.connection.on("connected", () => {
  console.log("MongoDB connected");
  autoSeedMenu();
});
mongoose.connection.on("error", (e) => console.error("MongoDB:", e));

const INITIAL_MENU = [
  { name: "Cheese Burger",   category: "Burger", price: 59000,  oldPrice: 69000,  rating: "4.8", isPromo: true,  image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=800&auto=format&fit=crop" },
  { name: "Beef Burger",     category: "Burger", price: 79000,  oldPrice: null,   rating: "4.7", isPromo: false, image: "https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=800&auto=format&fit=crop" },
  { name: "Cheese Pizza",    category: "Pizza",  price: 119000, oldPrice: 129000, rating: "4.9", isPromo: true,  image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=800&auto=format&fit=crop" },
  { name: "Pepperoni Pizza", category: "Pizza",  price: 149000, oldPrice: null,   rating: "4.8", isPromo: false, image: "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?q=80&w=800&auto=format&fit=crop" },
  { name: "Orange Juice",    category: "Drink",  price: 29000,  oldPrice: 35000,  rating: "4.6", isPromo: true,  image: "https://images.unsplash.com/photo-1600271886742-f049cd5bba3f?q=80&w=800&auto=format&fit=crop" },
  { name: "Chocolate Milk",  category: "Drink",  price: 39000,  oldPrice: null,   rating: "4.7", isPromo: false, image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?q=80&w=800&auto=format&fit=crop" },
  { name: "Strawberry Cake", category: "Cake",   price: 59000,  oldPrice: null,   rating: "4.8", isPromo: false, image: "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?q=80&w=800&auto=format&fit=crop" },
  { name: "Chocolate Cake",  category: "Cake",   price: 55000,  oldPrice: 69000,  rating: "4.9", isPromo: true,  image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=800&auto=format&fit=crop" },
];

async function autoSeedMenu() {
  try {
    const count = await MenuItem.countDocuments();
    if (count > 0) return;
    await MenuItem.insertMany(INITIAL_MENU);
    console.log(`Auto-seeded ${INITIAL_MENU.length} menu items`);
  } catch (e) {
    console.error("Auto-seed failed:", e);
  }
}

/* ── Config ── */
const JWT_SECRET     = process.env.JWT_SECRET;
const vnp_TmnCode    = process.env.VNP_TMN_CODE;
const vnp_HashSecret = process.env.VNP_HASH_SECRET;
const vnp_Url        = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
const vnp_ReturnUrl  = "pizzaorderapp://payment-result";

/* ════════════════════════════════════
   SOCKET.IO — auth JWT khi connect
════════════════════════════════════ */
io.use((socket, next) => {
  // Admin web gửi token qua auth handshake
  const token = socket.handshake.auth?.token;
  if (token) {
    try {
      socket.user = jwt.verify(token, JWT_SECRET);
    } catch {
      // không có token vẫn cho connect (mobile chưa đăng nhập)
    }
  }
  next();
});

io.on("connection", (socket) => {
  socket.on("join-user", (userId) => {
    // Chỉ join room nếu token khớp userId hoặc không có token (legacy)
    if (!socket.user || socket.user.userId === userId) {
      socket.join(userId);
    }
  });

  socket.on("join-admin", () => {
    if (socket.user?.role === "admin") {
      socket.join("admin-room");
    }
  });
});

/* ════════════════════════════════════
   AUTH
════════════════════════════════════ */
app.post(
  "/register",
  authLimiter,
  body("email").isEmail().withMessage("Email không hợp lệ"),
  body("password").isLength({ min: 6 }).withMessage("Mật khẩu ít nhất 6 ký tự"),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ error: errors.array()[0].msg });
    try {
      const { email, password } = req.body;
      if (await User.findOne({ email }))
        return res.status(400).json({ error: "Email đã tồn tại" });

      const hashed = await bcrypt.hash(password, 10);
      const user   = await User.create({ email, password: hashed });
      const token  = jwt.sign({ userId: user._id.toString(), role: user.role }, JWT_SECRET, { expiresIn: "30d" });
      res.json({ token, email: user.email, role: user.role });
    } catch {
      res.status(500).json({ error: "Server error" });
    }
  }
);

app.post(
  "/login",
  authLimiter,
  body("email").isEmail(),
  body("password").notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ error: "Email hoặc mật khẩu không hợp lệ" });
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });
      if (!user) return res.status(400).json({ error: "Email không tồn tại" });

      const ok = await bcrypt.compare(password, user.password);
      if (!ok) return res.status(400).json({ error: "Sai mật khẩu" });

      const token = jwt.sign({ userId: user._id.toString(), role: user.role }, JWT_SECRET, { expiresIn: "30d" });
      res.json({ token, email: user.email, role: user.role });
    } catch {
      res.status(500).json({ error: "Server error" });
    }
  }
);

/* ════════════════════════════════════
   PUSH TOKEN
════════════════════════════════════ */
app.post("/save-token", auth, async (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ error: "Thiếu token" });
  await PushToken.findOneAndUpdate({ userId: req.user.userId }, { token }, { upsert: true });
  res.json({ ok: true });
});

async function sendPush(userId, title, body) {
  const pt = await PushToken.findOne({ userId });
  if (!pt) return;
  fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ to: pt.token, title, body, sound: "default" }),
  }).catch(() => {});
}

/* ════════════════════════════════════
   PAYMENT
════════════════════════════════════ */
app.post(
  "/create-payment",
  auth,
  body("amount").isNumeric().withMessage("amount phải là số"),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });
    try {
      const { amount, items = [] } = req.body;
      const orderId = Date.now().toString();

      const order = await Order.create({ orderId, userId: req.user.userId, amount, items, status: "pending" });

      // Thông báo admin có đơn mới
      io.to("admin-room").emit("new-order", order);

      const now = new Date(Date.now() + 7 * 60 * 60 * 1000);
      const createDate = now.toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);

      const params = {
        vnp_Version:    "2.1.0",
        vnp_Command:    "pay",
        vnp_TmnCode,
        vnp_Amount:     String(Math.round(amount) * 100),
        vnp_CreateDate: createDate,
        vnp_CurrCode:   "VND",
        vnp_IpAddr:     req.headers["x-forwarded-for"] || req.socket.remoteAddress || "127.0.0.1",
        vnp_Locale:     "vn",
        vnp_OrderInfo:  "ThanhToanDonHang",
        vnp_OrderType:  "other",
        vnp_ReturnUrl,
        vnp_TxnRef:     orderId,
      };

      const sortedKeys = Object.keys(params).sort();
      const e          = encodeURIComponent;
      const signData   = sortedKeys.map((k) => `${k}=${e(params[k])}`).join("&");
      const hash       = crypto.createHmac("sha512", vnp_HashSecret).update(signData).digest("hex");

      res.json({ url: `${vnp_Url}?${signData}&vnp_SecureHash=${hash}`, orderId });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

/* ════════════════════════════════════
   VNPay IPN
════════════════════════════════════ */
app.get("/vnpay-ipn", async (req, res) => {
  if (!req.query.vnp_SecureHash)
    return res.status(400).json({ error: "Invalid" });

  const vnp_Params = { ...req.query };
  const secureHash = vnp_Params["vnp_SecureHash"];
  delete vnp_Params["vnp_SecureHash"];
  delete vnp_Params["vnp_SecureHashType"];

  const sortedKeys = Object.keys(vnp_Params).sort();
  const e          = encodeURIComponent;
  const signData   = sortedKeys.map((k) => `${k}=${e(vnp_Params[k])}`).join("&");
  const hash       = crypto.createHmac("sha512", vnp_HashSecret).update(signData).digest("hex");

  if (secureHash !== hash)
    return res.json({ RspCode: "97", Message: "Invalid signature" });

  const orderId      = vnp_Params["vnp_TxnRef"];
  const responseCode = vnp_Params["vnp_ResponseCode"];
  const status       = responseCode === "00" ? "paid" : "failed";

  const order = await Order.findOneAndUpdate({ orderId }, { status }, { new: true });

  if (order?.userId) {
    // Realtime: user + admin
    io.to(order.userId).emit("order-updated", order);
    io.to("admin-room").emit("order-updated", order);

    // Push notification
    const msg = status === "paid"
      ? `Đơn #${orderId.slice(-6)} thanh toán thành công 🎉`
      : `Đơn #${orderId.slice(-6)} thanh toán thất bại`;
    sendPush(order.userId, "PizzaOrder", msg);
  }

  res.json({ RspCode: "00", Message: "OK" });
});

/* ════════════════════════════════════
   ORDERS
════════════════════════════════════ */
app.post("/orders", auth, async (req, res) => {
  try {
    const { orderId, amount, items, status } = req.body;
    const order = await Order.findOneAndUpdate(
      { orderId },
      { userId: req.user.userId, amount, items, status },
      { upsert: true, new: true }
    );
    io.to(req.user.userId).emit("order-updated", order);
    io.to("admin-room").emit("order-updated", order);
    res.json(order);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/orders", auth, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.userId }).sort({ createdAt: -1 }).limit(50);
    res.json(orders);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

/* ════════════════════════════════════
   ADMIN
════════════════════════════════════ */
app.get("/admin/orders", auth, isAdmin, async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 }).limit(200);
  res.json(orders);
});

app.get("/admin/stats", auth, isAdmin, async (req, res) => {
  const [total, paid, pending, failed] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({ status: "paid" }),
    Order.countDocuments({ status: "pending" }),
    Order.countDocuments({ status: "failed" }),
  ]);
  const revenue = await Order.aggregate([
    { $match: { status: "paid" } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  res.json({ total, paid, pending, failed, revenue: revenue[0]?.total ?? 0 });
});

/* ════════════════════════════════════
   MENU — public read, admin write
════════════════════════════════════ */
app.get("/menu", async (req, res) => {
  try {
    const items = await MenuItem.find({ available: true }).sort({ category: 1, createdAt: 1 });
    res.json(items);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/admin/menu", auth, isAdmin, async (req, res) => {
  try {
    const items = await MenuItem.find().sort({ category: 1, createdAt: -1 });
    res.json(items);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

app.post(
  "/admin/menu",
  auth, isAdmin,
  body("name").notEmpty().withMessage("Thiếu tên món"),
  body("price").isNumeric().withMessage("Giá phải là số"),
  body("category").isIn(["Burger", "Pizza", "Drink", "Cake"]).withMessage("Danh mục không hợp lệ"),
  body("image").notEmpty().withMessage("Thiếu URL ảnh"),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });
    try {
      const item = await MenuItem.create(req.body);
      io.emit("menu-updated");
      res.json(item);
    } catch {
      res.status(500).json({ error: "Server error" });
    }
  }
);

app.put("/admin/menu/:id", auth, isAdmin, async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ error: "Không tìm thấy món" });
    io.emit("menu-updated");
    res.json(item);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

app.delete("/admin/menu/:id", auth, isAdmin, async (req, res) => {
  try {
    await MenuItem.findByIdAndDelete(req.params.id);
    io.emit("menu-updated");
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/", (req, res) => res.send("API is running"));

/* ── Start ── */
const PORT = process.env.PORT || 3000;
server.listen(PORT, "0.0.0.0", () => console.log(`Server: http://0.0.0.0:${PORT}`));
