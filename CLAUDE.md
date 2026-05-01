# PizzaOrderApp — CLAUDE.md

## Ngôn ngữ giao tiếp
**Luôn trả lời bằng tiếng Việt.**

---

## Tổng quan dự án

Ứng dụng đặt pizza React Native / Expo với thanh toán VNPay, lịch sử đơn hàng, realtime Socket.IO, và admin dashboard.

- **Frontend**: React Native + Expo (expo-router), TypeScript
- **Backend**: Node.js + Express + Socket.IO (`payment-server/server.js`)
- **Database**: MongoDB + Mongoose
- **Auth**: JWT (30 ngày), bcryptjs, role: `user` / `admin`
- **Thanh toán**: VNPay sandbox v2.1.0 (HMAC-SHA512)
- **Push notification**: Expo Push API (`https://exp.host/--/api/v2/push/send`)
- **Admin dashboard**: `web/index.html` — HTML thuần, không cần build

---

## Cấu trúc thư mục chính

```
PizzaOrderApp/
├── app/
│   ├── _layout.tsx          # Root layout, auth guard, socket hook
│   ├── index.tsx            # Màn hình chính (menu)
│   ├── cart.tsx             # Giỏ hàng + thanh toán VNPay / QR
│   ├── login.tsx            # Đăng nhập / đăng ký
│   ├── payment-result.tsx   # Xử lý deeplink return từ VNPay
│   ├── order-history.tsx    # Lịch sử đơn hàng
│   └── order.tsx
├── context/
│   ├── AuthContext.tsx      # JWT auth (token, email, role, login, register, logout)
│   └── CartContext.tsx      # Giỏ hàng (cartItems, addItem, clearCart)
├── hooks/
│   └── useOrderSocket.ts    # Socket.IO hook theo dõi đơn hàng realtime
├── constants/
│   └── server.ts            # SERVER_URL = "http://192.168.100.174:3000"
├── payment-server/
│   ├── server.js            # Express server chính
│   ├── seed-admin.js        # Tạo tài khoản admin (chạy 1 lần)
│   ├── .env                 # Secrets (không commit)
│   ├── models/
│   │   ├── Order.js
│   │   ├── User.js
│   │   └── PushToken.js
│   └── middleware/
│       ├── auth.js          # JWT Bearer verification
│       └── isAdmin.js       # Role check
└── web/
    └── index.html           # Admin dashboard (HTML thuần + Socket.IO CDN)
```

---

## Biến môi trường (`payment-server/.env`)

```
JWT_SECRET=pizza_jwt_super_secret_2026
VNP_TMN_CODE=QG1GJ66V
VNP_HASH_SECRET=SE8GIUWCEV6QVG7TK19SA8F35M6RPQUX
MONGO_URI=mongodb://127.0.0.1:27017/pizza-app
PORT=3000
```

---

## Tài khoản mặc định

| Role  | Email              | Password |
|-------|--------------------|----------|
| admin | admin@pizza.com    | admin123 |

Tạo bằng: `cd payment-server && node seed-admin.js`

---

## Khởi động server

```bash
# 1. Khởi động MongoDB
mongod
# hoặc nếu chưa có thư mục data:
mongod --dbpath C:\data\db

# 2. Khởi động backend (terminal riêng)
cd payment-server
node server.js

# 3. (Chỉ lần đầu) Tạo tài khoản admin
node seed-admin.js
```

---

## VNPay — Cách ký chữ ký đúng

Dùng `encodeURIComponent` cho **cả** signData **và** URL (khớp PHP `urlencode()`):

```typescript
const sortedKeys = Object.keys(params).sort();
const e = encodeURIComponent;
const signData = sortedKeys.map((k) => `${k}=${e(params[k])}`).join("&");
const hash = hmacSHA512(VNP_HASH_SECRET, signData);
const query = sortedKeys.map((k) => `${k}=${e(params[k])}`).join("&") + `&vnp_SecureHash=${hash}`;
return `${VNP_URL}?${query}`;
```

Mở VNPay bằng `Linking.openURL(url)` (KHÔNG dùng `WebBrowser.openBrowserAsync` — bị `{type:"locked"}` trên iOS Expo Go).

---

## Deep link

- Scheme: `pizzaorderapp://`
- Return URL VNPay: `pizzaorderapp://payment-result`
- expo-router tự route về `app/payment-result.tsx`
- Đọc params bằng `useLocalSearchParams()`

---

## Socket.IO rooms

| Room          | Ai vào               | Events nhận               |
|---------------|----------------------|---------------------------|
| `{userId}`    | User sau khi login   | `order-updated`           |
| `admin-room`  | Admin (JWT role)     | `new-order`, `order-updated` |

---

## API Endpoints

| Method | Path               | Auth         | Mô tả                      |
|--------|--------------------|--------------|----------------------------|
| POST   | /register          | —            | Đăng ký user               |
| POST   | /login             | —            | Đăng nhập, trả JWT         |
| POST   | /save-token        | JWT user     | Lưu Expo push token        |
| POST   | /create-payment    | JWT user     | Tạo URL thanh toán VNPay   |
| GET    | /vnpay-ipn         | —            | VNPay callback IPN         |
| POST   | /orders            | JWT user     | Lưu đơn hàng               |
| GET    | /orders            | JWT user     | Lấy lịch sử đơn hàng       |
| GET    | /admin/orders      | JWT admin    | Tất cả đơn hàng            |
| GET    | /admin/stats       | JWT admin    | Thống kê tổng quan         |

---

## Các lỗi đã fix

| Lỗi | Nguyên nhân | Fix |
|-----|-------------|-----|
| "Sai chữ ký" VNPay | encode sai params | Dùng `encodeURIComponent` cho cả signData lẫn URL |
| `{type:"locked"}` | `WebBrowser` bị khóa trong Expo Go iOS | Dùng `Linking.openURL` |
| Màn hình đứng | `await WebBrowser` chặn animation | Dùng `setTimeout(..., 300)` + bỏ await |
| Admin "Không kết nối server" | helmet chặn CORS + hardcode IP | `cors()` trước `helmet()`, tắt CSP, detect hostname |
| Asset không resolve | app.json trỏ file không tồn tại | Đổi tất cả về `icon.png` |

---

## Tính năng đã hoàn thành

- [x] Thanh toán VNPay sandbox
- [x] Thanh toán QR chuyển khoản (VietQR)
- [x] Deep link return → màn hình thành công/thất bại
- [x] Clear giỏ hàng sau thanh toán thành công
- [x] Lưu đơn hàng vào MongoDB
- [x] Lịch sử đơn hàng trong app
- [x] Đăng ký / Đăng nhập JWT
- [x] Role-based access (user / admin)
- [x] Realtime Socket.IO (user + admin)
- [x] Push notification qua Expo
- [x] Admin dashboard HTML (stats, filter, realtime, sound)
- [x] Bảo mật: helmet, rate limiting, express-validator

---

## Tính năng chưa làm / TODO

- [ ] Deploy lên VPS (Ubuntu + PM2 + Nginx + HTTPS)
- [ ] Đăng ký push token trong app (gọi `/save-token` sau login)
- [ ] Màn hình quản lý đơn cho admin trong app mobile
- [ ] Xác nhận đơn hàng / cập nhật trạng thái từ admin
