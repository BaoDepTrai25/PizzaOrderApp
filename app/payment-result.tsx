import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { SERVER_URL } from "../constants/server";

export default function PaymentResultScreen() {
  const params = useLocalSearchParams<Record<string, string>>();
  const { vnp_ResponseCode, vnp_TxnRef, vnp_Amount } = params;
  const router = useRouter();
  const { cartItems, clearCart } = useCart();
  const { token } = useAuth();

  const success = vnp_ResponseCode === "00";

  useEffect(() => {
    if (!success) return;
    const amount = vnp_Amount ? Math.round(Number(vnp_Amount) / 100) : 0;
    fetch(`${SERVER_URL}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        orderId: vnp_TxnRef ?? Date.now().toString(),
        amount,
        items: cartItems,
        status: "paid",
      }),
    }).catch(() => {});
    clearCart();
  }, []);

  return (
    <View style={styles.container}>
      <View style={[styles.iconBox, success ? styles.iconSuccess : styles.iconFail]}>
        <Ionicons
          name={success ? "checkmark" : "close"}
          size={56}
          color="#fff"
        />
      </View>

      <Text style={styles.title}>
        {success ? "Thanh toán thành công!" : "Thanh toán thất bại"}
      </Text>
      <Text style={styles.sub}>
        {success
          ? "Đơn hàng của bạn đã được xác nhận."
          : `Giao dịch bị từ chối (mã ${vnp_ResponseCode ?? "?"}).`}
      </Text>

      <TouchableOpacity
        style={[styles.btn, !success && styles.btnFail]}
        onPress={() => router.replace("/")}
      >
        <Text style={styles.btnText}>
          {success ? "Về trang chủ" : "Thử lại"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  iconBox: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
  },
  iconSuccess: { backgroundColor: "#00C853" },
  iconFail: { backgroundColor: "#F44336" },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#111",
    marginBottom: 10,
    textAlign: "center",
  },
  sub: {
    fontSize: 15,
    color: "#666",
    textAlign: "center",
    marginBottom: 36,
    lineHeight: 22,
  },
  btn: {
    backgroundColor: "#ff7a00",
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 18,
  },
  btnFail: { backgroundColor: "#F44336" },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
