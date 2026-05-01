import { Ionicons } from "@expo/vector-icons";
import CryptoJS from "crypto-js";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Image,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useCart } from "../context/CartContext";

/* ───── Bank transfer config ───── */
const BANK_ID = "BIDV";
const ACCOUNT_NO = "4251987670";
const ACCOUNT_NAME = "NGUYEN DUONG THE BAO";

/* ───── VNPay config ───── */
const VNP_TMN_CODE = "QG1GJ66V";
const VNP_HASH_SECRET = "SE8GIUWCEV6QVG7TK19SA8F35M6RPQUX";
const VNP_URL = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
const VNP_RETURN_URL = "pizzaorderapp://payment-result";

function hmacSHA512(secret: string, data: string): string {
  return CryptoJS.HmacSHA512(data, secret).toString(CryptoJS.enc.Hex);
}

function buildVNPayUrl(amountVND: number): string {
  const orderId = Date.now().toString();

  // Vietnam time (UTC+7)
  const now = new Date(Date.now() + 7 * 60 * 60 * 1000);
  const createDate = now.toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);

  const params: Record<string, string> = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: VNP_TMN_CODE,
    vnp_Amount: String(Math.round(amountVND) * 100),
    vnp_CreateDate: createDate,
    vnp_CurrCode: "VND",
    vnp_IpAddr: "127.0.0.1",
    vnp_Locale: "vn",
    vnp_OrderInfo: "ThanhToanDonHang",
    vnp_OrderType: "other",
    vnp_ReturnUrl: VNP_RETURN_URL,
    vnp_TxnRef: orderId,
  };

  const sortedKeys = Object.keys(params).sort();

  // VNPay PHP reference uses urlencode() for both sign data and URL
  // encodeURIComponent matches urlencode for our values (no spaces)
  const e = encodeURIComponent;
  const signData = sortedKeys.map((k) => `${k}=${e(params[k])}`).join("&");
  const hash = hmacSHA512(VNP_HASH_SECRET, signData);
  const query =
    sortedKeys.map((k) => `${k}=${e(params[k])}`).join("&") +
    `&vnp_SecureHash=${hash}`;

  return `${VNP_URL}?${query}`;
}

const formatPriceVN = (price: number) => price.toLocaleString("vi-VN") + "đ";

type PaymentMethod = "vnpay" | "bank" | null;

const PAYMENT_METHODS = [
  {
    id: "vnpay" as PaymentMethod,
    label: "VNPay",
    sub: "Ví VNPay, ATM, Visa, QR",
    iconName: "card-outline" as const,
    textIcon: "VNPAY",
    color: "#0066CC",
    bg: "#E8F0FF",
  },
  {
    id: "bank" as PaymentMethod,
    label: "Chuyển khoản ngân hàng",
    sub: "BIDV • " + ACCOUNT_NO,
    iconName: "business-outline" as const,
    textIcon: null,
    color: "#00A651",
    bg: "#E6F7EE",
  },
];

export default function CartScreen() {
  const { cartItems, increaseQty, decreaseQty, removeFromCart, totalPrice } =
    useCart();
  const router = useRouter();

  const [showPaymentSheet, setShowPaymentSheet] = useState(false);
  const [selected, setSelected] = useState<PaymentMethod>("bank");
  const [showQR, setShowQR] = useState(false);

  const orderInfo = `Pizza order ${Date.now()}`;
  const qrUrl =
    `https://img.vietqr.io/image/${BANK_ID}-${ACCOUNT_NO}-compact2.png` +
    `?amount=${Math.round(totalPrice)}` +
    `&addInfo=${encodeURIComponent(orderInfo)}` +
    `&accountName=${encodeURIComponent(ACCOUNT_NAME)}`;

  const handleConfirmPayment = () => {
    setShowPaymentSheet(false);
    if (selected === "vnpay") {
      setTimeout(async () => {
        try {
          const url = buildVNPayUrl(totalPrice);
          await Linking.openURL(url);
        } catch (err: any) {
          Alert.alert("Lỗi", err?.message ?? "Không mở được trang thanh toán");
        }
      }, 300);
    } else {
      setTimeout(() => setShowQR(true), 300);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Giỏ hàng</Text>
        <TouchableOpacity onPress={() => router.push("/order-history" as any)}>
          <Ionicons name="time-outline" size={24} color="#ff7a00" />
        </TouchableOpacity>
      </View>

      {cartItems.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>Chưa có món nào</Text>
        </View>
      ) : (
        <>
          <ScrollView showsVerticalScrollIndicator={false}>
            {cartItems.map((item) => (
              <View key={item.id} style={styles.card}>
                <Image source={{ uri: item.image }} style={styles.image} />
                <View style={styles.info}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.category}>{item.category}</Text>
                  <Text style={styles.price}>{formatPriceVN(item.price)}</Text>
                </View>
                <View style={styles.rightBox}>
                  <TouchableOpacity
                    onPress={() => removeFromCart(item.id)}
                    style={styles.deleteBtn}
                  >
                    <Ionicons name="trash-outline" size={18} color="#ff7a00" />
                  </TouchableOpacity>
                  <View style={styles.qtyBox}>
                    <TouchableOpacity
                      style={styles.qtyBtn}
                      onPress={() => decreaseQty(item.id)}
                    >
                      <Ionicons name="remove" size={18} color="#fff" />
                    </TouchableOpacity>
                    <Text style={styles.qtyText}>{item.quantity}</Text>
                    <TouchableOpacity
                      style={styles.qtyBtn}
                      onPress={() => increaseQty(item.id)}
                    >
                      <Ionicons name="add" size={18} color="#fff" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}
            <View style={{ height: 20 }} />
          </ScrollView>

          <View style={styles.summary}>
            <View style={styles.row}>
              <Text style={styles.totalLabel}>Tổng cộng</Text>
              <Text style={styles.totalValue}>{formatPriceVN(totalPrice)}</Text>
            </View>
            <TouchableOpacity
              style={styles.checkoutBtn}
              onPress={() => setShowPaymentSheet(true)}
            >
              <Text style={styles.checkoutText}>Thanh toán</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* ── Payment method sheet ── */}
      <Modal visible={showPaymentSheet} animationType="slide" transparent>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />

            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Chọn phương thức thanh toán</Text>
              <TouchableOpacity onPress={() => setShowPaymentSheet(false)}>
                <Ionicons name="close" size={24} color="#111" />
              </TouchableOpacity>
            </View>

            {/* Amount row */}
            <View style={styles.amountRow}>
              <Text style={styles.amountRowLabel}>Tổng thanh toán</Text>
              <Text style={styles.amountRowValue}>{formatPriceVN(totalPrice)}</Text>
            </View>

            <Text style={styles.sectionLabel}>Phương thức</Text>

            {PAYMENT_METHODS.map((m) => {
              const isSelected = selected === m.id;
              return (
                <TouchableOpacity
                  key={m.id}
                  style={[
                    styles.methodCard,
                    isSelected && styles.methodCardSelected,
                  ]}
                  onPress={() => setSelected(m.id)}
                  activeOpacity={0.8}
                >
                  {/* Icon */}
                  <View style={[styles.methodIconBox, { backgroundColor: m.bg }]}>
                    {m.textIcon ? (
                      <Text style={[styles.methodTextIcon, { color: m.color }]}>{m.textIcon}</Text>
                    ) : (
                      <Ionicons name={m.iconName} size={24} color={m.color} />
                    )}
                  </View>

                  {/* Labels */}
                  <View style={styles.methodText}>
                    <Text style={styles.methodLabel}>{m.label}</Text>
                    <Text style={styles.methodSub}>{m.sub}</Text>
                  </View>

                  {/* Radio */}
                  <View style={[styles.radio, isSelected && styles.radioSelected]}>
                    {isSelected && <View style={styles.radioDot} />}
                  </View>
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              style={[styles.confirmBtn, !selected && styles.confirmBtnDisabled]}
              onPress={handleConfirmPayment}
              disabled={!selected}
            >
              <Text style={styles.confirmBtnText}>Xác nhận thanh toán</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── QR Modal ── */}
      <Modal visible={showQR} animationType="slide" transparent>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Quét QR để thanh toán</Text>
              <TouchableOpacity onPress={() => setShowQR(false)}>
                <Ionicons name="close" size={24} color="#111" />
              </TouchableOpacity>
            </View>

            <View style={styles.qrWrapper}>
              <Image
                source={{ uri: qrUrl }}
                style={styles.qrImage}
                resizeMode="contain"
              />
            </View>

            <View style={styles.bankInfo}>
              <Text style={styles.bankName}>🏦 BIDV</Text>
              <Text style={styles.bankAccount}>{ACCOUNT_NO}</Text>
              <Text style={styles.bankHolder}>{ACCOUNT_NAME}</Text>
            </View>

            <View style={styles.amountBox}>
              <Text style={styles.amountLabel}>Số tiền</Text>
              <Text style={styles.amountValue}>{formatPriceVN(totalPrice)}</Text>
            </View>

            <Text style={styles.hint}>
              Mở app ngân hàng → Quét mã QR → Xác nhận
            </Text>

            <TouchableOpacity
              style={styles.confirmBtn}
              onPress={() => setShowQR(false)}
            >
              <Text style={styles.confirmBtnText}>Đã chuyển khoản</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f8f8", padding: 18, paddingTop: 50 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  title: { fontSize: 28, fontWeight: "700", color: "#111" },
  emptyBox: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyText: { fontSize: 16, color: "#666" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 14,
    flexDirection: "row",
    marginBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  image: { width: 90, height: 90, borderRadius: 18 },
  info: { flex: 1, marginLeft: 12, justifyContent: "center" },
  name: { fontSize: 18, fontWeight: "700", color: "#111" },
  category: { fontSize: 13, color: "#777", marginTop: 4 },
  price: { color: "#ff7a00", fontSize: 18, fontWeight: "800", marginTop: 8 },
  rightBox: { justifyContent: "space-between", alignItems: "center" },
  deleteBtn: { padding: 4 },
  qtyBox: { flexDirection: "row", alignItems: "center" },
  qtyBtn: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: "#ff7a00", justifyContent: "center", alignItems: "center",
  },
  qtyText: { minWidth: 28, textAlign: "center", fontSize: 16, fontWeight: "700" },
  summary: { backgroundColor: "#fff", borderRadius: 24, padding: 18, marginTop: 10 },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  totalLabel: { fontSize: 18, fontWeight: "700", color: "#111" },
  totalValue: { fontSize: 20, fontWeight: "800", color: "#ff7a00" },
  checkoutBtn: {
    marginTop: 6, backgroundColor: "#ff7a00",
    paddingVertical: 16, borderRadius: 18, alignItems: "center",
  },
  checkoutText: { color: "#fff", fontSize: 16, fontWeight: "700" },

  // Sheet
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, paddingBottom: 44,
  },
  sheetHandle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: "#ddd", alignSelf: "center", marginBottom: 16,
  },
  sheetHeader: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 20,
  },
  sheetTitle: { fontSize: 20, fontWeight: "700", color: "#111" },

  // Amount row
  amountRow: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", backgroundColor: "#fff4eb",
    borderRadius: 14, padding: 14, marginBottom: 20,
  },
  amountRowLabel: { fontSize: 15, color: "#555", fontWeight: "600" },
  amountRowValue: { fontSize: 20, fontWeight: "800", color: "#ff7a00" },

  sectionLabel: { fontSize: 13, color: "#999", fontWeight: "600", marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.5 },

  // Method card
  methodCard: {
    flexDirection: "row", alignItems: "center",
    borderWidth: 1.5, borderColor: "#eee", borderRadius: 18,
    padding: 14, marginBottom: 12, backgroundColor: "#fff",
  },
  methodCardSelected: { borderColor: "#ff7a00", backgroundColor: "#fff9f5" },
  methodIconBox: {
    width: 48, height: 48, borderRadius: 14,
    justifyContent: "center", alignItems: "center", marginRight: 14,
  },
  methodLogoImg: { width: 32, height: 32 },
  methodTextIcon: { fontSize: 11, fontWeight: "800", letterSpacing: 0.5 },
  methodText: { flex: 1 },
  methodLabel: { fontSize: 16, fontWeight: "700", color: "#111" },
  methodSub: { fontSize: 13, color: "#888", marginTop: 2 },
  radio: {
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 2, borderColor: "#ccc",
    justifyContent: "center", alignItems: "center",
  },
  radioSelected: { borderColor: "#ff7a00" },
  radioDot: { width: 11, height: 11, borderRadius: 6, backgroundColor: "#ff7a00" },

  // Confirm btn
  confirmBtn: {
    marginTop: 8, backgroundColor: "#ff7a00",
    paddingVertical: 16, borderRadius: 18, alignItems: "center",
  },
  confirmBtnDisabled: { backgroundColor: "#ffc89a" },
  confirmBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },

  // QR
  qrWrapper: {
    alignItems: "center", backgroundColor: "#f8f8f8",
    borderRadius: 20, padding: 16, marginBottom: 20,
  },
  qrImage: { width: 220, height: 220 },
  bankInfo: { alignItems: "center", marginBottom: 16 },
  bankName: { fontSize: 16, fontWeight: "700", color: "#111", marginBottom: 4 },
  bankAccount: { fontSize: 22, fontWeight: "800", color: "#111", letterSpacing: 2, marginBottom: 4 },
  bankHolder: { fontSize: 14, color: "#555", fontWeight: "600" },
  amountBox: {
    flexDirection: "row", justifyContent: "space-between",
    backgroundColor: "#fff4eb", borderRadius: 14, padding: 14, marginBottom: 14,
  },
  amountLabel: { fontSize: 16, color: "#555", fontWeight: "600" },
  amountValue: { fontSize: 18, fontWeight: "800", color: "#ff7a00" },
  hint: { textAlign: "center", fontSize: 13, color: "#888", marginBottom: 20 },
});
