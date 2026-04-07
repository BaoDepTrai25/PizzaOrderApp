import { useMemo } from "react";
import {
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const imageMap = {
  pizza1: require("../assets/pizza1.png"),
  pizza2: require("../assets/pizza2.png"),
  pizza3: require("../assets/pizza3.png"),
};

export default function CartScreen({ cartItems, removeFromCart }) {
  const totalOrder = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + item.itemTotal, 0);
  }, [cartItems]);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Image source={imageMap[item.image]} style={styles.image} />

      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{item.name}</Text>
        <Text>Size: {item.selectedSize.name}</Text>
        <Text>
          Add-ons:{" "}
          {item.selectedAddons.length > 0
            ? item.selectedAddons.map((a) => a.name).join(", ")
            : "Không có"}
        </Text>
        <Text>Số lượng: {item.quantity}</Text>
        <Text style={styles.price}>${item.itemTotal.toFixed(2)}</Text>
      </View>

      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() => removeFromCart(item.cartItemId)}
      >
        <Text style={{ color: "#fff" }}>Xóa</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {cartItems.length === 0 ? (
        <Text style={styles.empty}>Giỏ hàng đang trống</Text>
      ) : (
        <>
          <FlatList
            data={cartItems}
            keyExtractor={(item) => item.cartItemId}
            renderItem={renderItem}
          />

          <View style={styles.totalBox}>
            <Text style={styles.totalText}>Tổng đơn hàng:</Text>
            <Text style={styles.totalPrice}>${totalOrder.toFixed(2)}</Text>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  empty: {
    fontSize: 20,
    textAlign: "center",
    marginTop: 50,
  },
  card: {
    flexDirection: "row",
    backgroundColor: "#fafafa",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#eee",
  },
  image: {
    width: 70,
    height: 70,
    resizeMode: "contain",
    marginRight: 12,
  },
  name: {
    fontSize: 18,
    fontWeight: "bold",
  },
  price: {
    marginTop: 6,
    color: "#7ac943",
    fontWeight: "bold",
    fontSize: 16,
  },
  deleteBtn: {
    backgroundColor: "red",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  totalBox: {
    marginTop: 10,
    padding: 16,
    borderTopWidth: 1,
    borderColor: "#ddd",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  totalText: {
    fontSize: 20,
    fontWeight: "bold",
  },
  totalPrice: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#7ac943",
  },
});
