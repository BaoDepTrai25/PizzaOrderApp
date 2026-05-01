import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useAuth } from "../context/AuthContext";
import { SERVER_URL } from "../constants/server";

type Order = {
  orderId: string;
  amount: number;
  status: "pending" | "paid" | "failed";
  createdAt: string;
};

const STATUS_CONFIG = {
  paid:    { label: "Thành công", color: "#00C853", icon: "checkmark-circle" as const },
  pending: { label: "Đang chờ",   color: "#FF9800", icon: "time" as const },
  failed:  { label: "Thất bại",   color: "#F44336", icon: "close-circle" as const },
};

const formatPrice = (n: number) => n.toLocaleString("vi-VN") + "đ";
const formatDate  = (s: string) =>
  new Date(s).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" });

export default function OrderHistoryScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const router = useRouter();
  const { token } = useAuth();

  useEffect(() => {
    fetch(`${SERVER_URL}/orders`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then(setOrders)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  const renderItem = ({ item }: { item: Order }) => {
    const cfg = STATUS_CONFIG[item.status] ?? STATUS_CONFIG.pending;
    return (
      <View style={styles.card}>
        <View style={styles.cardLeft}>
          <Text style={styles.orderId}>#{item.orderId.slice(-8)}</Text>
          <Text style={styles.date}>{formatDate(item.createdAt)}</Text>
        </View>
        <View style={styles.cardRight}>
          <Text style={styles.amount}>{formatPrice(item.amount)}</Text>
          <View style={styles.statusRow}>
            <Ionicons name={cfg.icon} size={14} color={cfg.color} />
            <Text style={[styles.statusText, { color: cfg.color }]}>{cfg.label}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color="#111" />
        </TouchableOpacity>
        <Text style={styles.title}>Lịch sử đơn hàng</Text>
        <View style={{ width: 36 }} />
      </View>

      {loading && <ActivityIndicator style={{ marginTop: 40 }} color="#ff7a00" />}

      {error && (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>Không kết nối được server</Text>
          <Text style={styles.emptyHint}>{SERVER_URL}</Text>
        </View>
      )}

      {!loading && !error && orders.length === 0 && (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>Chưa có đơn hàng nào</Text>
        </View>
      )}

      <FlatList
        data={orders}
        keyExtractor={(item) => item.orderId}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f8f8", paddingTop: 50 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  backBtn: { padding: 6 },
  title: { fontSize: 20, fontWeight: "700", color: "#111" },

  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardLeft: { gap: 4 },
  orderId: { fontSize: 15, fontWeight: "700", color: "#111" },
  date: { fontSize: 12, color: "#999" },
  cardRight: { alignItems: "flex-end", gap: 4 },
  amount: { fontSize: 16, fontWeight: "800", color: "#ff7a00" },
  statusRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  statusText: { fontSize: 12, fontWeight: "600" },

  emptyBox: { flex: 1, alignItems: "center", justifyContent: "center", marginTop: 60 },
  emptyText: { fontSize: 16, color: "#666", marginBottom: 6 },
  emptyHint: { fontSize: 12, color: "#aaa" },
});
