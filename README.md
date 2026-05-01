# 🍕 PizzaOrderApp

Ứng dụng đặt đồ ăn React Native / Expo tích hợp thanh toán VNPay, realtime Socket.IO và admin dashboard.

---

## 📱 Tính năng

### Người dùng (Mobile App)
- Xem thực đơn theo danh mục (Burger, Pizza, Drink, Cake)
- Tìm kiếm món ăn
- Xem ưu đãi / khuyến mãi
- Giỏ hàng & thanh toán
  - **VNPay** (sandbox)
  - **QR chuyển khoản** (VietQR)
- Xem lịch sử đơn hàng
- Nhận thông báo realtime khi đơn được xác nhận
- Đăng ký / Đăng nhập (JWT)

### Admin (Web Dashboard)
- **Thống kê**: tổng đơn, doanh thu, trạng thái
- **Quản lý thực đơn**: thêm, sửa, xoá món — cập nhật ngay trên app user
- **Quản lý đơn hàng**: lọc theo trạng thái, xem chi tiết món đặt
- Realtime: đơn mới hiện ngay, có âm thanh thông báo

---

## 🛠 Công nghệ

| Layer | Stack |
|-------|-------|
| Mobile | React Native, Expo, expo-router, TypeScript |
| Backend | Node.js, Express, Socket.IO |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| Thanh toán | VNPay sandbox v2.1.0 (HMAC-SHA512) |
| Push notification | Expo Push API |
| Admin UI | HTML + CSS thuần, Socket.IO CDN |

---

## 📁 Cấu trúc thư mục

```
PizzaOrderApp/
├── app/                    # Màn hình (expo-router)
│   ├── _layout.tsx         # Root layout, auth guard
│   ├── index.tsx           # Trang chủ (menu)
│   ├── login.tsx           # Đăng nhập / Đăng ký
│   ├── cart.tsx            # Giỏ hàng + thanh toán
│   ├── payment-result.tsx  # Kết quả thanh toán VNPay
│   └── order-history.tsx   # Lịch sử đơn hàng
├── context/                # React Context
│   ├── AuthContext.tsx
│   ├── CartContext.tsx
│   └── MenuVersionContext.tsx
├── hooks/
│   └── useOrderSocket.ts   # Socket.IO hook
├── constants/
│   └── server.ts           # SERVER_URL
├── payment-server/         # Backend Node.js
│   ├── server.js
│   ├── seed-admin.js       # Tạo tài khoản admin
│   ├── seed-menu.js        # Seed thực đơn ban đầu
│   ├── models/
│   │   ├── Order.js
│   │   ├── User.js
│   │   ├── MenuItem.js
│   │   └── PushToken.js
│   └── middleware/
│       ├── auth.js
│       └── isAdmin.js
└── web/
    └── index.html          # Admin dashboard
```

---

## ⚙️ Cài đặt & Chạy

### Yêu cầu
- Node.js >= 18
- MongoDB (local hoặc Atlas)
- Expo Go (trên điện thoại)

### 1. Cài dependencies

```bash
# App mobile
npm install

# Backend
cd payment-server
npm install
```

### 2. Cấu hình môi trường

Tạo file `payment-server/.env`:

```env
JWT_SECRET=pizza_jwt_super_secret_2026
VNP_TMN_CODE=QG1GJ66V
VNP_HASH_SECRET=SE8GIUWCEV6QVG7TK19SA8F35M6RPQUX
MONGO_URI=mongodb://127.0.0.1:27017/pizza-app
PORT=3000
```

### 3. Khởi động

```bash
# Terminal 1 — MongoDB
mongod

# Terminal 2 — Backend
cd payment-server
node server.js

# Terminal 3 — App
npx expo start
```

> Server tự động seed thực đơn khi khởi động lần đầu.

### 4. Tạo tài khoản admin (lần đầu)

```bash
cd payment-server
node seed-admin.js
```

| Role  | Email           | Password |
|-------|-----------------|----------|
| Admin | admin@pizza.com | admin123 |

### 5. Mở Admin Dashboard

Mở file `web/index.html` trong trình duyệt (dùng Live Server hoặc double-click).

---

## 🔌 API Endpoints

| Method | Path | Auth | Mô tả |
|--------|------|------|-------|
| POST | /register | — | Đăng ký |
| POST | /login | — | Đăng nhập |
| GET | /menu | — | Lấy thực đơn |
| POST | /create-payment | JWT | Tạo link VNPay |
| GET | /vnpay-ipn | — | Callback VNPay |
| POST | /orders | JWT | Lưu đơn hàng |
| GET | /orders | JWT | Lịch sử đơn |
| GET | /admin/orders | Admin | Tất cả đơn hàng |
| GET | /admin/stats | Admin | Thống kê |
| GET/POST | /admin/menu | Admin | Quản lý thực đơn |
| PUT/DELETE | /admin/menu/:id | Admin | Sửa / Xoá món |

---

## 📡 Socket.IO Events

| Event | Chiều | Mô tả |
|-------|-------|-------|
| `join-user` | Client → Server | User vào room của mình |
| `join-admin` | Client → Server | Admin vào admin-room |
| `order-updated` | Server → Client | Cập nhật trạng thái đơn |
| `new-order` | Server → Admin | Có đơn mới |
| `menu-updated` | Server → All | Thực đơn vừa thay đổi |
