import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function PaymentSuccessScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>✅</Text>
      <Text style={styles.title}>Thanh toán thành công</Text>
      <Text style={styles.desc}>Đơn hàng của bạn đã được xác nhận</Text>

      <TouchableOpacity
        style={styles.btn}
        onPress={() => navigation.navigate("Home")}
      >
        <Text style={styles.btnText}>Về trang chủ</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  icon: { fontSize: 60 },
  title: { fontSize: 22, fontWeight: "700", marginTop: 10 },
  desc: { color: "#666", marginTop: 6 },
  btn: {
    marginTop: 20,
    backgroundColor: "#ff7a00",
    padding: 14,
    borderRadius: 12,
  },
  btnText: { color: "#fff", fontWeight: "700" },
});
