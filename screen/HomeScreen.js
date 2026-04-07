import { useMemo, useState } from "react";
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

export default function OrderScreen({ route, navigation, addToCart }) {
  const { product } = route.params;

  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [quantity, setQuantity] = useState(1);

  const toggleAddon = (addon) => {
    const existed = selectedAddons.find((item) => item.id === addon.id);

    if (existed) {
      setSelectedAddons((prev) => prev.filter((item) => item.id !== addon.id));
    } else {
      setSelectedAddons((prev) => [...prev, addon]);
    }
  };

  const totalPrice = useMemo(() => {
    const addonTotal = selectedAddons.reduce(
      (sum, item) => sum + item.price,
      0,
    );
    return (selectedSize.price + addonTotal) * quantity;
  }, [selectedSize, selectedAddons, quantity]);

  const handleAddToCart = () => {
    const cartItem = {
      cartItemId: Date.now().toString(),
      productId: product.id,
      name: product.name,
      image: product.image,
      selectedSize,
      selectedAddons,
      quantity,
      itemTotal: totalPrice,
    };

    addToCart(cartItem);
    navigation.navigate("Cart");
  };

  return (
    <FlatList
      ListHeaderComponent={
        <View style={styles.container}>
          <Image source={imageMap[product.image]} style={styles.mainImage} />

          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.desc}>{product.description}</Text>

          <Text style={styles.sectionTitle}>Chọn size</Text>
          {product.sizes.map((size) => (
            <TouchableOpacity
              key={size.id}
              style={[
                styles.optionRow,
                selectedSize.id === size.id && styles.optionSelected,
              ]}
              onPress={() => setSelectedSize(size)}
            >
              <Text>{size.name}</Text>
              <Text>${size.price.toFixed(2)}</Text>
            </TouchableOpacity>
          ))}

          <Text style={styles.sectionTitle}>Chọn add-ons</Text>
          {product.addons.map((addon) => {
            const checked = selectedAddons.some((item) => item.id === addon.id);

            return (
              <TouchableOpacity
                key={addon.id}
                style={[styles.optionRow, checked && styles.optionSelected]}
                onPress={() => toggleAddon(addon)}
              >
                <Text>{addon.name}</Text>
                <Text>${addon.price.toFixed(2)}</Text>
              </TouchableOpacity>
            );
          })}

          <Text style={styles.sectionTitle}>Số lượng</Text>
          <View style={styles.quantityRow}>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => quantity > 1 && setQuantity(quantity - 1)}
            >
              <Text style={styles.qtyText}>-</Text>
            </TouchableOpacity>

            <Text style={styles.quantityValue}>{quantity}</Text>

            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => setQuantity(quantity + 1)}
            >
              <Text style={styles.qtyText}>+</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.addCartBtn} onPress={handleAddToCart}>
            <Text style={styles.addCartText}>
              Add (${totalPrice.toFixed(2)})
            </Text>
          </TouchableOpacity>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  mainImage: {
    width: "100%",
    height: 220,
    resizeMode: "contain",
    marginBottom: 16,
  },
  name: {
    fontSize: 24,
    fontWeight: "bold",
  },
  desc: {
    fontSize: 16,
    color: "#555",
    marginVertical: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 10,
  },
  optionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 14,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    marginBottom: 10,
  },
  optionSelected: {
    borderColor: "#7ac943",
    backgroundColor: "#eef9e7",
  },
  quantityRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },
  qtyBtn: {
    width: 45,
    height: 45,
    backgroundColor: "#7ac943",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
  },
  qtyText: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
  },
  quantityValue: {
    fontSize: 22,
    marginHorizontal: 20,
    fontWeight: "bold",
  },
  addCartBtn: {
    marginTop: 30,
    backgroundColor: "#7ac943",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
  },
  addCartText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
